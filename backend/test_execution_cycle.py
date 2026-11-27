
from cpu_engine import create_cpu_state
from memory import Memory
from execution_cycle import execute_next_instruction


cpu = create_cpu_state()
memory = Memory()

# Initial register values
cpu["registers"]["A"] = 10
cpu["registers"]["B"] = 5

# Program starting address
cpu["PC"] = 0x2000

# Load actual 8085 opcodes
memory.write(0x2000, 0x80)  # ADD B
memory.write(0x2001, 0x90)  # SUB B
memory.write(0x2002, 0x04)  # INR B
memory.write(0x2003, 0x05)  # DCR B
memory.write(0x2004, 0x2F)  # CMA


# TEST 1: ADD B
result = execute_next_instruction(cpu, memory)

assert result["instruction"] == "ADD"
assert cpu["registers"]["A"] == 15
assert cpu["PC"] == 0x2001

print("TEST 1 PASS: Fetch + Decode + ADD")


# TEST 2: SUB B
result = execute_next_instruction(cpu, memory)

assert result["instruction"] == "SUB"
assert cpu["registers"]["A"] == 10
assert cpu["PC"] == 0x2002

print("TEST 2 PASS: Fetch + Decode + SUB")


# TEST 3: INR B
result = execute_next_instruction(cpu, memory)

assert result["instruction"] == "INR"
assert cpu["registers"]["B"] == 6
assert cpu["PC"] == 0x2003

print("TEST 3 PASS: Fetch + Decode + INR")


# TEST 4: DCR B
result = execute_next_instruction(cpu, memory)

assert result["instruction"] == "DCR"
assert cpu["registers"]["B"] == 5
assert cpu["PC"] == 0x2004

print("TEST 4 PASS: Fetch + Decode + DCR")


# TEST 5: CMA
result = execute_next_instruction(cpu, memory)

assert result["instruction"] == "CMA"
assert cpu["registers"]["A"] == 0xF5
assert cpu["PC"] == 0x2005

print("TEST 5 PASS: Fetch + Decode + CMA")


print("\nALL EXECUTION CYCLE TESTS PASSED!")
