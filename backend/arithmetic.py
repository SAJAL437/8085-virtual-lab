
# 8085 Arithmetic Simulator
# Module: Arithmetic Operations

# Validate 8-bit input
def validate_8bit(value):

    if not isinstance(value, int) or isinstance(value, bool):
        raise ValueError("Input must be an integer.")

    if value < 0 or value > 255:
        raise ValueError("Value must be between 00H and FFH.")

    return value


# 1. ADD Instruction
def add(accumulator, operand):

    validate_8bit(accumulator)
    validate_8bit(operand)

    total = accumulator + operand

    result = total & 0xFF

    carry = 1 if total > 255 else 0

    auxiliary_carry = (
        1 if (accumulator & 0x0F) + (operand & 0x0F) > 15
        else 0
    )

    return {
        "result": result,
        "carry": carry,
        "auxiliary_carry": auxiliary_carry
    }


# 2. SUB Instruction
def sub(accumulator, operand):

    validate_8bit(accumulator)
    validate_8bit(operand)

    difference = accumulator - operand

    result = difference & 0xFF

    borrow = 1 if accumulator < operand else 0

    auxiliary_borrow = (
        1 if (accumulator & 0x0F) < (operand & 0x0F)
        else 0
    )

    return {
        "result": result,
        "carry": borrow,
        "auxiliary_carry": auxiliary_borrow
    }


# 3. INR Instruction
def inr(register_value):

    validate_8bit(register_value)

    result = (register_value + 1) & 0xFF

    auxiliary_carry = (
        1 if (register_value & 0x0F) == 0x0F
        else 0
    )

    return {
        "result": result,
        "carry": None,
        "auxiliary_carry": auxiliary_carry
    }


# 4. DCR Instruction
def dcr(register_value):

    validate_8bit(register_value)

    result = (register_value - 1) & 0xFF

    auxiliary_borrow = (
        1 if (register_value & 0x0F) == 0
        else 0
    )

    return {
        "result": result,
        "carry": None,
        "auxiliary_carry": auxiliary_borrow
    }
