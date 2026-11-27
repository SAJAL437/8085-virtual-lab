
from cpu_engine import create_cpu_state
from memory import Memory
from fetch_cycle import fetch_opcode


# Create CPU and memory
cpu = create_cpu_state()
memory = Memory()

# Set starting address
cpu["PC"] = 0x2000

# Load opcodes into memory
memory.write(0x2000, 0x80)
memory.write(0x2001, 0x90)
memory.write(0x2002, 0x04)

# Test 1: Fetch first opcode
opcode = fetch_opcode(cpu, memory)

assert opcode == 0x80
assert cpu["PC"] == 0x2001

print("TEST 1 PASS: Fetch first opcode")

# Test 2: Fetch second opcode
opcode = fetch_opcode(cpu, memory)

assert opcode == 0x90
assert cpu["PC"] == 0x2002

print("TEST 2 PASS: Fetch second opcode")

# Test 3: Fetch third opcode
opcode = fetch_opcode(cpu, memory)

assert opcode == 0x04
assert cpu["PC"] == 0x2003

print("TEST 3 PASS: Fetch third opcode")

# Test 4: PC boundary wraparound
cpu["PC"] = 0xFFFF
memory.write(0xFFFF, 0x2F)

opcode = fetch_opcode(cpu, memory)

assert opcode == 0x2F
assert cpu["PC"] == 0x0000

print("TEST 4 PASS: PC boundary wraparound")

print("\nALL FETCH CYCLE TESTS PASSED!")
