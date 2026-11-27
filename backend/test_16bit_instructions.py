
from cpu_engine import create_cpu_state, execute_instruction


# TEST 1: INX B
cpu = create_cpu_state()

cpu["registers"]["B"] = 0x12
cpu["registers"]["C"] = 0x34

result = execute_instruction(cpu, "INX", operand_register="B")

assert result["registers"]["B"] == 0x12
assert result["registers"]["C"] == 0x35
assert result["result"] == 0x1235

print("TEST 1 PASS: INX B")


# TEST 2: INX D
cpu = create_cpu_state()

cpu["registers"]["D"] = 0x20
cpu["registers"]["E"] = 0xFF

result = execute_instruction(cpu, "INX", operand_register="D")

assert result["result"] == 0x2100

print("TEST 2 PASS: INX D")


# TEST 3: INX H
cpu = create_cpu_state()

cpu["registers"]["H"] = 0x10
cpu["registers"]["L"] = 0x10

result = execute_instruction(cpu, "INX", operand_register="H")

assert result["result"] == 0x1011

print("TEST 3 PASS: INX H")


# TEST 4: DCX B
cpu = create_cpu_state()

cpu["registers"]["B"] = 0x12
cpu["registers"]["C"] = 0x34

result = execute_instruction(cpu, "DCX", operand_register="B")

assert result["result"] == 0x1233

print("TEST 4 PASS: DCX B")


# TEST 5: DCX D
cpu = create_cpu_state()

cpu["registers"]["D"] = 0x20
cpu["registers"]["E"] = 0x00

result = execute_instruction(cpu, "DCX", operand_register="D")

assert result["result"] == 0x1FFF

print("TEST 5 PASS: DCX D")


# TEST 6: DCX H
cpu = create_cpu_state()

cpu["registers"]["H"] = 0x10
cpu["registers"]["L"] = 0x10

result = execute_instruction(cpu, "DCX", operand_register="H")

assert result["result"] == 0x100F

print("TEST 6 PASS: DCX H")


# TEST 7: XCHG
cpu = create_cpu_state()

cpu["registers"]["D"] = 0x12
cpu["registers"]["E"] = 0x34

cpu["registers"]["H"] = 0x56
cpu["registers"]["L"] = 0x78

result = execute_instruction(cpu, "XCHG")

assert result["registers"]["D"] == 0x56
assert result["registers"]["E"] == 0x78

assert result["registers"]["H"] == 0x12
assert result["registers"]["L"] == 0x34

print("TEST 7 PASS: XCHG")


# TEST 8: Flags must remain unchanged
cpu = create_cpu_state()

cpu["registers"]["B"] = 0x12
cpu["registers"]["C"] = 0x34

cpu["flags"] = {
    "S": 1,
    "Z": 0,
    "AC": 1,
    "P": 1,
    "CY": 1
}

previous_flags = cpu["flags"].copy()

execute_instruction(cpu, "INX", operand_register="B")

assert cpu["flags"] == previous_flags

print("TEST 8 PASS: Flags Preserved")


# TEST 9: Program Counter
cpu = create_cpu_state()

initial_pc = cpu["PC"]

execute_instruction(cpu, "INX", operand_register="B")

assert cpu["PC"] == initial_pc + 1

print("TEST 9 PASS: PC Update")


# TEST 10: INX SP
cpu = create_cpu_state()

result = execute_instruction(cpu, "INX", operand_register="SP")

assert result["SP"] == 0xFFFF

print("TEST 10 PASS: INX SP")


print("\nALL 16-BIT INSTRUCTION TESTS PASSED!")
