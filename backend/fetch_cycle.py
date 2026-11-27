
"""
8085 Fetch Cycle

Fetches an opcode from memory using the Program Counter.
"""

def fetch_opcode(cpu_state, memory):

    pc = cpu_state["PC"]

    # Validate PC address
    if isinstance(pc, bool) or not isinstance(pc, int):
        raise ValueError("Program Counter must be an integer.")

    if not 0 <= pc <= 0xFFFF:
        raise ValueError("Program Counter is outside memory range.")

    # Fetch opcode from memory
    opcode = memory.read(pc)

    # Move PC to the next memory location
    cpu_state["PC"] = (pc + 1) & 0xFFFF

    return opcode
