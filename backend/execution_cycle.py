
"""
8085 Decode and Execute Cycle

Connects:
1. Fetch Cycle
2. Instruction Decoder
3. CPU Engine
"""

from fetch_cycle import fetch_opcode
from instruction_decoder import decode_opcode
from cpu_engine import execute_instruction


def execute_next_instruction(cpu_state, memory):

    # STEP 1: FETCH
    opcode = fetch_opcode(cpu_state, memory)

    # STEP 2: DECODE
    decoded = decode_opcode(opcode)

    instruction = decoded["instruction"]

    operand_register = decoded["operand_register"]
    target_register = decoded["target_register"]

    # STEP 3: EXECUTE
    result = execute_instruction(
        cpu_state=cpu_state,
        instruction=instruction,
        operand_register=operand_register or "B",
        target_register=target_register or "A",
        update_pc=False,
        memory=memory
    )

    # Return execution details
    return {
        "opcode": opcode,
        "opcode_hex": f"{opcode:02X}H",
        "instruction": instruction,
        "decoded": decoded,
        "execution": result,
        "cpu_state": cpu_state
    }
