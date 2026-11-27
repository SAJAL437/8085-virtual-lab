
from instruction_decoder import decode_opcode


def run_test(opcode, expected_instruction, expected_operand=None):
    decoded = decode_opcode(opcode)

    assert decoded["instruction"] == expected_instruction

    if expected_operand is not None:
        actual_operand = (
            decoded["operand_register"]
            or decoded["target_register"]
        )

        assert actual_operand == expected_operand

    print(
        f"TEST PASS: {opcode:02X}H -> "
        f"{decoded['instruction']} "
        f"{expected_operand or ''}"
    )


# ADD
run_test(0x80, "ADD", "B")
run_test(0x81, "ADD", "C")

# SUB
run_test(0x90, "SUB", "B")

# INR
run_test(0x04, "INR", "B")
run_test(0x3C, "INR", "A")

# DCR
run_test(0x05, "DCR", "B")
run_test(0x3D, "DCR", "A")

# Logical instructions
run_test(0xA0, "ANA", "B")
run_test(0xA8, "XRA", "B")
run_test(0xB0, "ORA", "B")
run_test(0xB8, "CMP", "B")

# CMA
run_test(0x2F, "CMA")

# INX
run_test(0x03, "INX", "B")
run_test(0x13, "INX", "D")
run_test(0x23, "INX", "H")
run_test(0x33, "INX", "SP")

# DCX
run_test(0x0B, "DCX", "B")
run_test(0x1B, "DCX", "D")
run_test(0x2B, "DCX", "H")
run_test(0x3B, "DCX", "SP")

# XCHG
run_test(0xEB, "XCHG")

# Memory operand decoding
decoded = decode_opcode(0x86)
assert decoded["instruction"] == "ADD"
assert decoded["operand_register"] == "M"

print("TEST PASS: Memory operand decoding")

# Invalid opcode
try:
    decode_opcode(0x00)
    raise AssertionError("Invalid opcode was accepted.")
except ValueError:
    print("TEST PASS: Invalid opcode validation")

print("\nALL INSTRUCTION DECODER TESTS PASSED!")

