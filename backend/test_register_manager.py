
from cpu_engine import create_cpu_state
from register_manager import RegisterManager

cpu = create_cpu_state()
manager = RegisterManager(cpu)


# TEST 1: Set and Get BC
manager.set_pair("BC", 0x253A)

assert cpu["registers"]["B"] == 0x25
assert cpu["registers"]["C"] == 0x3A
assert manager.get_pair("BC") == 0x253A

print("TEST 1 PASS: BC Pair")


# TEST 2: Set and Get DE
manager.set_pair("DE", 0x1234)

assert manager.get_pair("DE") == 0x1234

print("TEST 2 PASS: DE Pair")


# TEST 3: Set and Get HL
manager.set_pair("HL", 0xABCD)

assert manager.get_pair("HL") == 0xABCD

print("TEST 3 PASS: HL Pair")


# TEST 4: Increment Pair
manager.set_pair("BC", 0xFFFF)

result = manager.increment_pair("BC")

assert result == 0x0000

print("TEST 4 PASS: Register Pair Increment")


# TEST 5: Decrement Pair
manager.set_pair("DE", 0x0000)

result = manager.decrement_pair("DE")

assert result == 0xFFFF

print("TEST 5 PASS: Register Pair Decrement")


# TEST 6: Exchange DE and HL
manager.set_pair("DE", 0x1234)
manager.set_pair("HL", 0x5678)

manager.exchange_de_hl()

assert manager.get_pair("DE") == 0x5678
assert manager.get_pair("HL") == 0x1234

print("TEST 6 PASS: XCHG Operation")


# TEST 7: Stack Pointer
manager.set_pair("SP", 0xFFFE)

assert manager.get_pair("SP") == 0xFFFE

manager.increment_pair("SP")

assert manager.get_pair("SP") == 0xFFFF

print("TEST 7 PASS: Stack Pointer Management")


# TEST 8: Invalid Pair
try:
    manager.get_pair("XY")
    raise AssertionError("Invalid pair was accepted.")

except ValueError:
    print("TEST 8 PASS: Invalid Pair Validation")


print("\nALL REGISTER MANAGER TESTS PASSED!")
