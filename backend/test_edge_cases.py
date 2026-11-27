
from cpu_engine import create_cpu_state, execute_instruction

cpu = create_cpu_state()

# TEST 1: ADD overflow
cpu["registers"]["A"] = 0xFF
cpu["registers"]["B"] = 0x01

result = execute_instruction(cpu, "ADD", "B")

assert result["registers"]["A"] == 0x00
assert result["flags"]["CY"] == 1
assert result["flags"]["Z"] == 1
print("TEST 1 PASS: ADD overflow")


# TEST 2: SUB underflow
cpu = create_cpu_state()
cpu["registers"]["A"] = 0x00
cpu["registers"]["B"] = 0x01

result = execute_instruction(cpu, "SUB", "B")

assert result["registers"]["A"] == 0xFF
assert result["flags"]["CY"] == 1
assert result["flags"]["S"] == 1
print("TEST 2 PASS: SUB underflow")


# TEST 3: INR overflow
cpu = create_cpu_state()
cpu["registers"]["B"] = 0xFF
cpu["flags"]["CY"] = 1

result = execute_instruction(cpu, "INR", target_register="B")

assert result["registers"]["B"] == 0x00
assert result["flags"]["Z"] == 1
assert result["flags"]["CY"] == 1
print("TEST 3 PASS: INR overflow and CY preserved")


# TEST 4: DCR underflow
cpu = create_cpu_state()
cpu["registers"]["B"] = 0x00
cpu["flags"]["CY"] = 1

result = execute_instruction(cpu, "DCR", target_register="B")

assert result["registers"]["B"] == 0xFF
assert result["flags"]["S"] == 1
assert result["flags"]["CY"] == 1
print("TEST 4 PASS: DCR underflow and CY preserved")


# TEST 5: Program Counter
cpu = create_cpu_state()
initial_pc = cpu["PC"]

execute_instruction(cpu, "INR", target_register="A")

assert cpu["PC"] == initial_pc + 1
print("TEST 5 PASS: Program Counter updated")


print("\nALL EDGE CASE TESTS PASSED!")
