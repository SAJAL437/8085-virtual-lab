
from cpu_engine import create_cpu_state, execute_instruction


# TEST 1: ADD
cpu = create_cpu_state()
cpu["registers"]["A"] = 0x25
cpu["registers"]["B"] = 0x15

result = execute_instruction(cpu, "ADD", "B")

assert result["registers"]["A"] == 0x3A
print("TEST 1 PASS: ADD")


# TEST 2: SUB
cpu = create_cpu_state()
cpu["registers"]["A"] = 0x25
cpu["registers"]["B"] = 0x15

result = execute_instruction(cpu, "SUB", "B")

assert result["registers"]["A"] == 0x10
print("TEST 2 PASS: SUB")


# TEST 3: INR
cpu = create_cpu_state()
cpu["registers"]["B"] = 0x0F

result = execute_instruction(cpu, "INR", target_register="B")

assert result["registers"]["B"] == 0x10
print("TEST 3 PASS: INR")


# TEST 4: DCR
cpu = create_cpu_state()
cpu["registers"]["B"] = 0x10

result = execute_instruction(cpu, "DCR", target_register="B")

assert result["registers"]["B"] == 0x0F
print("TEST 4 PASS: DCR")


# TEST 5: ANA
cpu = create_cpu_state()
cpu["registers"]["A"] = 0xF0
cpu["registers"]["B"] = 0x0F

result = execute_instruction(cpu, "ANA", "B")

assert result["registers"]["A"] == 0x00
assert result["flags"]["CY"] == 0
assert result["flags"]["AC"] == 1
print("TEST 5 PASS: ANA")


# TEST 6: ORA
cpu = create_cpu_state()
cpu["registers"]["A"] = 0xF0
cpu["registers"]["B"] = 0x0F

result = execute_instruction(cpu, "ORA", "B")

assert result["registers"]["A"] == 0xFF
print("TEST 6 PASS: ORA")


# TEST 7: XRA
cpu = create_cpu_state()
cpu["registers"]["A"] = 0xAA
cpu["registers"]["B"] = 0xFF

result = execute_instruction(cpu, "XRA", "B")

assert result["registers"]["A"] == 0x55
print("TEST 7 PASS: XRA")


# TEST 8: CMA
cpu = create_cpu_state()
cpu["registers"]["A"] = 0x55
cpu["flags"]["CY"] = 1

result = execute_instruction(cpu, "CMA")

assert result["registers"]["A"] == 0xAA
assert result["flags"]["CY"] == 1
print("TEST 8 PASS: CMA")


# TEST 9: CMP
cpu = create_cpu_state()
cpu["registers"]["A"] = 0x10
cpu["registers"]["B"] = 0x20

result = execute_instruction(cpu, "CMP", "B")

assert result["registers"]["A"] == 0x10
assert result["result"] == 0xF0
assert result["flags"]["CY"] == 1
print("TEST 9 PASS: CMP")


# TEST 10: PC Update
cpu = create_cpu_state()

execute_instruction(cpu, "INR", target_register="A")
execute_instruction(cpu, "DCR", target_register="A")

assert cpu["PC"] == 0x2002
print("TEST 10 PASS: PC Update")


print("\nALL INTEGRATION TESTS PASSED!")
