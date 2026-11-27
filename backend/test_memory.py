
from memory import Memory

memory = Memory()

# TEST 1: Write and Read
memory.write(0x2000, 0x3A)

assert memory.read(0x2000) == 0x3A
print("TEST 1 PASS: Memory Write and Read")


# TEST 2: Load Program
program = [0x3E, 0x25, 0x06, 0x15]

memory.load_program(0x2000, program)

assert memory.read(0x2000) == 0x3E
assert memory.read(0x2001) == 0x25
assert memory.read(0x2002) == 0x06
assert memory.read(0x2003) == 0x15

print("TEST 2 PASS: Program Loading")


# TEST 3: First and Last Memory Address
memory.write(0x0000, 0xAA)
memory.write(0xFFFF, 0x55)

assert memory.read(0x0000) == 0xAA
assert memory.read(0xFFFF) == 0x55

print("TEST 3 PASS: Memory Address Boundaries")


# TEST 4: Invalid Address
try:
    memory.read(0x10000)
    raise AssertionError("Invalid address was accepted.")
except ValueError:
    print("TEST 4 PASS: Invalid Address Validation")


# TEST 5: Display Memory
result = memory.display(0x2000, 4)

assert result["2000H"] == "3EH"
assert result["2001H"] == "25H"

print("TEST 5 PASS: Memory Display")


# TEST 6: Clear Memory
memory.clear()

assert memory.read(0x2000) == 0x00
assert memory.read(0xFFFF) == 0x00

print("TEST 6 PASS: Memory Clear")


print("\nALL MEMORY TESTS PASSED!")
