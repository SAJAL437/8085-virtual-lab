
# 8085 Arithmetic Simulator
# Module: Logical Operations

from arithmetic import validate_8bit


# 1. ANA Instruction
def ana(accumulator, operand):

    validate_8bit(accumulator)
    validate_8bit(operand)

    result = accumulator & operand

    return {
        "result": result,
        "carry": 0,
        "auxiliary_carry": 1
    }


# 2. ORA Instruction
def ora(accumulator, operand):

    validate_8bit(accumulator)
    validate_8bit(operand)

    result = accumulator | operand

    return {
        "result": result,
        "carry": 0,
        "auxiliary_carry": 0
    }


# 3. XRA Instruction
def xra(accumulator, operand):

    validate_8bit(accumulator)
    validate_8bit(operand)

    result = accumulator ^ operand

    return {
        "result": result,
        "carry": 0,
        "auxiliary_carry": 0
    }


# 4. CMA Instruction
def cma(accumulator):

    validate_8bit(accumulator)

    result = (~accumulator) & 0xFF

    return {
        "result": result
    }


# 5. CMP Instruction
def cmp(accumulator, operand):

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
