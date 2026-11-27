
"""
8085 Program Runner

Supports:
1. STEP - Execute one instruction
2. RUN  - Execute instructions continuously
3. HALT - Stop program execution

HLT opcode: 76H
"""

from fetch_cycle import fetch_opcode
from execution_cycle import execute_next_instruction


class ProgramRunner:

    def __init__(self, cpu_state, memory):

        self.cpu_state = cpu_state
        self.memory = memory

        self.halted = False
        self.history = []
        self.total_steps = 0

    # -----------------------------------------
    # STEP: Execute one instruction
    # -----------------------------------------

    def step(self):

        if self.halted:

            return {
                "status": "HALTED",
                "message": "Program has already stopped."
            }

        pc_before = self.cpu_state["PC"]

        # Check whether next opcode is HLT (76H)
        opcode = self.memory.read(pc_before)

        if opcode == 0x76:

            fetch_opcode(self.cpu_state, self.memory)

            self.halted = True

            record = {
                "step": self.total_steps + 1,
                "address": f"{pc_before:04X}H",
                "opcode": "76H",
                "instruction": "HLT",
                "status": "HALTED"
            }

            self.total_steps += 1
            self.history.append(record)

            return record

        # Execute the next instruction
        result = execute_next_instruction(
            self.cpu_state,
            self.memory
        )

        record = {
            "step": self.total_steps + 1,
            "address": f"{pc_before:04X}H",
            "opcode": result["opcode_hex"],
            "instruction": result["instruction"],
            "result": result["execution"]["result"],
            "status": "EXECUTED"
        }

        self.total_steps += 1
        self.history.append(record)

        return record

    # -----------------------------------------
    # RUN: Execute until HLT or step limit
    # -----------------------------------------

    def run(self, max_steps=1000):

        if isinstance(max_steps, bool) or not isinstance(max_steps, int):
            raise ValueError("max_steps must be an integer.")

        if max_steps <= 0:
            raise ValueError("max_steps must be greater than zero.")

        executed = []

        while not self.halted and len(executed) < max_steps:

            result = self.step()

            executed.append(result)

            if self.halted:
                break

        if self.halted:
            reason = "HLT"
        else:
            reason = "MAX_STEPS_REACHED"

        return {
            "halted": self.halted,
            "reason": reason,
            "steps_executed": len(executed),
            "total_steps": self.total_steps,
            "history": executed,
            "cpu_state": self.cpu_state
        }

    # -----------------------------------------
    # HALT: Manually stop execution
    # -----------------------------------------

    def halt(self):

        self.halted = True

        return {
            "status": "HALTED",
            "message": "Program manually stopped."
        }

    # -----------------------------------------
    # Get complete execution history
    # -----------------------------------------

    def get_history(self):

        return self.history
