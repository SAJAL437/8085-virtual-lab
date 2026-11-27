
from cpu_engine import create_cpu_state, execute_instruction
from memory import Memory


def setup():

    cpu = create_cpu_state()
    memory = Memory()

    cpu["registers"]["H"] = 0x20
    cpu["registers"]["L"] = 0x00

    return cpu, memory


# -----------------------------------------
# TEST 1: ADD M
# -----------------------------------------

cpu, memory = setup()

cpu["registers"]["A"] = 10
memory.write(0x2000, 5)

execute_instruction(
    cpu, "ADD",
    operand_register="M",
    memory=memory
)

assert cpu["registers"]["A"] == 15

print("TEST 1 PASS: ADD M")


# -----------------------------------------
# TEST 2: SUB M
# -----------------------------------------

cpu, memory = setup()

cpu["registers"]["A"] = 10
memory.write(0x2000, 5)

execute_instruction(
    cpu, "SUB",
    operand_register="M",
    memory=memory
)

assert cpu["registers"]["A"] == 5

print("TEST 2 PASS: SUB M")


# -----------------------------------------
# TEST 3: INR M
# -----------------------------------------

cpu, memory = setup()

memory.write(0x2000, 0x0F)

execute_instruction(
    cpu, "INR",
    target_register="M",
    memory=memory
)

assert memory.read(0x2000) == 0x10

print("TEST 3 PASS: INR M")


# -----------------------------------------
# TEST 4: DCR M
# -----------------------------------------

cpu, memory = setup()

memory.write(0x2000, 0x10)

execute_instruction(
    cpu, "DCR",
    target_register="M",
    memory=memory
)

assert memory.read(0x2000) == 0x0F

print("TEST 4 PASS: DCR M")


# -----------------------------------------
# TEST 5: ANA M
# -----------------------------------------

cpu, memory = setup()

cpu["registers"]["A"] = 0xF0
memory.write(0x2000, 0x0F)

execute_instruction(
    cpu, "ANA",
    operand_register="M",
    memory=memory
)

assert cpu["registers"]["A"] == 0x00

print("TEST 5 PASS: ANA M")


# -----------------------------------------
# TEST 6: ORA M
# -----------------------------------------

cpu, memory = setup()

cpu["registers"]["A"] = 0xF0
memory.write(0x2000, 0x0F)

execute_instruction(
    cpu, "ORA",
    operand_register="M",
    memory=memory
)

assert cpu["registers"]["A"] == 0xFF

print("TEST 6 PASS: ORA M")


# -----------------------------------------
# TEST 7: XRA M
# -----------------------------------------

cpu, memory = setup()

cpu["registers"]["A"] = 0xFF
memory.write(0x2000, 0x0F)

execute_instruction(
    cpu, "XRA",
    operand_register="M",
    memory=memory
)

assert cpu["registers"]["A"] == 0xF0

print("TEST 7 PASS: XRA M")


# -----------------------------------------
# TEST 8: CMP M
# -----------------------------------------

cpu, memory = setup()

cpu["registers"]["A"] = 10
memory.write(0x2000, 10)

execute_instruction(
    cpu, "CMP",
    operand_register="M",
    memory=memory
)

assert cpu["registers"]["A"] == 10
assert cpu["flags"]["Z"] == 1

print("TEST 8 PASS: CMP M")


# -----------------------------------------
# TEST 9: CY PRESERVATION IN INR M
# -----------------------------------------

cpu, memory = setup()

cpu["flags"]["CY"] = 1
memory.write(0x2000, 0x20)

execute_instruction(
    cpu, "INR",
    target_register="M",
    memory=memory
)

assert cpu["flags"]["CY"] == 1

print("TEST 9 PASS: INR M preserves CY")


# -----------------------------------------
# TEST 10: MEMORY REQUIRED
# -----------------------------------------

cpu = create_cpu_state()

try:

    execute_instruction(
        cpu, "ADD",
        operand_register="M"
    )

    raise AssertionError("Memory validation failed.")

except ValueError:

    print("TEST 10 PASS: Memory validation")


print("\nALL MEMORY OPERAND TESTS PASSED!")
