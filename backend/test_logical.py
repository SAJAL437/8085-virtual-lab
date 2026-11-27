
from logical import ana, ora, xra, cma, cmp


# TEST 1: ANA
result = ana(0xF0, 0x0F)

assert result["result"] == 0x00
assert result["carry"] == 0
assert result["auxiliary_carry"] == 1

print("TEST 1 PASS: ANA")


# TEST 2: ORA
result = ora(0xF0, 0x0F)

assert result["result"] == 0xFF
assert result["carry"] == 0
assert result["auxiliary_carry"] == 0

print("TEST 2 PASS: ORA")


# TEST 3: XRA
result = xra(0xAA, 0xFF)

assert result["result"] == 0x55
assert result["carry"] == 0
assert result["auxiliary_carry"] == 0

print("TEST 3 PASS: XRA")


# TEST 4: CMA
result = cma(0x55)

assert result["result"] == 0xAA

print("TEST 4 PASS: CMA")


# TEST 5: CMP - Equal values
result = cmp(0x25, 0x25)

assert result["result"] == 0x00
assert result["carry"] == 0

print("TEST 5 PASS: CMP equal")


# TEST 6: CMP - First value smaller
result = cmp(0x10, 0x20)

assert result["result"] == 0xF0
assert result["carry"] == 1

print("TEST 6 PASS: CMP borrow")


print("\nALL LOGICAL TESTS PASSED!")
