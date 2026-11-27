
"""
8085 Virtual Lab - Flask REST API

Connects:
1. React Frontend
2. Flask REST API
3. 8085 CPU Engine
4. Memory Management
5. Program Runner
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from uuid import uuid4

from cpu_engine import create_cpu_state
from memory import Memory
from program_runner import ProgramRunner


app = Flask(__name__)
CORS(app)

# Each session gets its own CPU, Memory and ProgramRunner.
sessions = {}


# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def parse_number(value):
    """Convert decimal or hexadecimal input into an integer."""

    if isinstance(value, bool):
        raise ValueError("Boolean values are not valid numbers.")

    if isinstance(value, int):
        return value

    if isinstance(value, str):
        value = value.strip().upper()

        if value.endswith("H"):
            return int(value[:-1], 16)

        if value.startswith("0X"):
            return int(value, 16)

        return int(value, 10)

    raise ValueError("Invalid number format.")


def create_session():
    session_id = str(uuid4())

    cpu_state = create_cpu_state()
    memory = Memory()
    runner = ProgramRunner(cpu_state, memory)

    sessions[session_id] = {
        "cpu_state": cpu_state,
        "memory": memory,
        "runner": runner
    }

    return session_id


def get_session():
    """Get session using request header or JSON body."""

    data = request.get_json(silent=True) or {}

    session_id = (
        request.headers.get("X-Session-ID")
        or data.get("session_id")
    )

    if not session_id or session_id not in sessions:
        return None

    return sessions[session_id]


def get_cpu_response(session):
    """Return current CPU state."""

    return {
        "registers": session["cpu_state"]["registers"],
        "flags": session["cpu_state"]["flags"],
        "PC": session["cpu_state"]["PC"],
        "SP": session["cpu_state"]["SP"],
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "success",
        "message": "8085 Virtual Lab API is running.",
        "version": "1.0"
    })


# --------------------------------------------------
# CREATE SESSION
# --------------------------------------------------

@app.route("/api/session", methods=["POST"])
def new_session():

    session_id = create_session()
    session = sessions[session_id]

    return jsonify({
        "status": "success",
        "message": "8085 CPU session created.",
        "session_id": session_id,
        "cpu_state": get_cpu_response(session)
    }), 201


# --------------------------------------------------
# GET CPU STATE
# --------------------------------------------------

@app.route("/api/state", methods=["GET"])
def get_state():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    return jsonify({
        "status": "success",
        "cpu_state": get_cpu_response(session),
        "halted": session["runner"].halted,
        "total_steps": session["runner"].total_steps
    })


# --------------------------------------------------
# UPDATE REGISTERS
# --------------------------------------------------

@app.route("/api/registers", methods=["POST"])
def update_registers():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    try:
        data = request.get_json(silent=True) or {}
        cpu_state = session["cpu_state"]

        registers = data.get("registers", {})

        if not isinstance(registers, dict):
            raise ValueError("Registers must be an object.")

        for name, value in registers.items():

            name = name.upper()

            if name not in cpu_state["registers"]:
                raise ValueError(f"Invalid register: {name}")

            value = parse_number(value)

            if not 0 <= value <= 0xFF:
                raise ValueError(
                    f"Register {name} must be between 00H and FFH."
                )

            cpu_state["registers"][name] = value

        if "PC" in data:
            value = parse_number(data["PC"])

            if not 0 <= value <= 0xFFFF:
                raise ValueError(
                    "PC must be between 0000H and FFFFH."
                )

            cpu_state["PC"] = value

        if "SP" in data:
            value = parse_number(data["SP"])

            if not 0 <= value <= 0xFFFF:
                raise ValueError(
                    "SP must be between 0000H and FFFFH."
                )

            cpu_state["SP"] = value

        # Start fresh execution history after manual changes.
        session["runner"] = ProgramRunner(
            cpu_state,
            session["memory"]
        )

        return jsonify({
            "status": "success",
            "message": "CPU registers updated.",
            "cpu_state": get_cpu_response(session)
        })

    except (ValueError, TypeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400


# --------------------------------------------------
# LOAD PROGRAM INTO MEMORY
# --------------------------------------------------

@app.route("/api/load", methods=["POST"])
def load_program():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    try:
        data = request.get_json(silent=True) or {}

        if "program" not in data:
            raise ValueError("Program data is required.")

        program_data = data["program"]

        if not isinstance(program_data, (list, tuple)):
            raise ValueError("Program must be a list of bytes.")

        start_address = parse_number(
            data.get("start_address", "2000H")
        )

        memory = session["memory"]

        memory.validate_address(start_address)

        if start_address + len(program_data) > memory.MEMORY_SIZE:
            raise ValueError("Program exceeds available memory.")

        program = [
            parse_number(byte)
            for byte in program_data
        ]

        # Validate all bytes before modifying memory.
        for byte in program:
            memory.validate_data(byte)

        memory.clear()
        memory.load_program(start_address, program)

        cpu_state = session["cpu_state"]
        cpu_state["PC"] = start_address

        # Fresh runner for newly loaded program.
        session["runner"] = ProgramRunner(cpu_state, memory)

        return jsonify({
            "status": "success",
            "message": "Program loaded successfully.",
            "start_address": f"{start_address:04X}H",
            "bytes_loaded": len(program),
            "cpu_state": get_cpu_response(session)
        })

    except (ValueError, TypeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400


# --------------------------------------------------
# STEP - EXECUTE ONE INSTRUCTION
# --------------------------------------------------

@app.route("/api/step", methods=["POST"])
def execute_step():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    try:
        result = session["runner"].step()

        return jsonify({
            "status": "success",
            "execution": result,
            "cpu_state": get_cpu_response(session),
            "halted": session["runner"].halted,
            "total_steps": session["runner"].total_steps
        })

    except (ValueError, TypeError, NotImplementedError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400


# --------------------------------------------------
# RUN - EXECUTE COMPLETE PROGRAM
# --------------------------------------------------

@app.route("/api/run", methods=["POST"])
def run_program():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    try:
        data = request.get_json(silent=True) or {}

        max_steps = parse_number(
            data.get("max_steps", 1000)
        )

        result = session["runner"].run(
            max_steps=max_steps
        )

        return jsonify({
            "status": "success",
            "execution": result,
            "cpu_state": get_cpu_response(session)
        })

    except (ValueError, TypeError, NotImplementedError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400


# --------------------------------------------------
# HALT - STOP PROGRAM
# --------------------------------------------------

@app.route("/api/halt", methods=["POST"])
def halt_program():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    result = session["runner"].halt()

    return jsonify({
        "status": "success",
        "execution": result,
        "halted": session["runner"].halted
    })


# --------------------------------------------------
# EXECUTION HISTORY
# --------------------------------------------------

@app.route("/api/history", methods=["GET"])
def execution_history():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    return jsonify({
        "status": "success",
        "history": session["runner"].get_history(),
        "total_steps": session["runner"].total_steps
    })


# --------------------------------------------------
# MEMORY DISPLAY
# --------------------------------------------------

@app.route("/api/memory", methods=["GET"])
def display_memory():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    try:
        start_address = parse_number(
            request.args.get("start", "2000H")
        )

        count = parse_number(
            request.args.get("count", "16")
        )

        contents = session["memory"].display(
            start_address,
            count
        )

        return jsonify({
            "status": "success",
            "memory": contents
        })

    except (ValueError, TypeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400


# --------------------------------------------------
# WRITE ONE BYTE INTO MEMORY
# --------------------------------------------------

@app.route("/api/memory/write", methods=["POST"])
def write_memory():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    try:
        data = request.get_json(silent=True) or {}

        if "address" not in data or "value" not in data:
            raise ValueError(
                "Both address and value are required."
            )

        address = parse_number(data["address"])
        value = parse_number(data["value"])

        if not 0 <= address <= 0xFFFF:
            raise ValueError(
                "Address must be between 0000H and FFFFH."
            )

        if not 0 <= value <= 0xFF:
            raise ValueError(
                "Memory value must be between 00H and FFH."
            )

        session["memory"].write(address, value)

        return jsonify({
            "status": "success",
            "message": "Memory byte updated successfully.",
            "address": address,
            "address_hex": f"{address:04X}H",
            "value": value,
            "value_hex": f"{value:02X}H"
        })

    except (ValueError, TypeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400


# --------------------------------------------------
# RESET CPU, MEMORY AND RUNNER
# --------------------------------------------------

@app.route("/api/reset", methods=["POST"])
def reset_session():

    session = get_session()

    if session is None:
        return jsonify({
            "status": "error",
            "message": "Invalid or missing session ID."
        }), 400

    cpu_state = create_cpu_state()
    memory = Memory()
    runner = ProgramRunner(cpu_state, memory)

    session["cpu_state"] = cpu_state
    session["memory"] = memory
    session["runner"] = runner

    return jsonify({
        "status": "success",
        "message": "CPU and memory reset successfully.",
        "cpu_state": get_cpu_response(session)
    })


# --------------------------------------------------
# API ERROR HANDLERS
# --------------------------------------------------

@app.errorhandler(404)
def not_found(error):

    return jsonify({
        "status": "error",
        "message": "API endpoint not found."
    }), 404


@app.errorhandler(500)
def internal_error(error):

    return jsonify({
        "status": "error",
        "message": "Internal server error."
    }), 500


# --------------------------------------------------
# START SERVER
# --------------------------------------------------

if __name__ == "__main__":

    print("=" * 50)
    print("8085 VIRTUAL LAB - FLASK API")
    print("=" * 50)
    print("Server: http://127.0.0.1:5000")
    print("Health: http://127.0.0.1:5000/api/health")
    print("=" * 50)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
