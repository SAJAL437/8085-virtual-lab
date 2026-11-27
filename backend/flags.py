
# 8085 Arithmetic Simulator
# Module: Condition Flags

def calculate_flags(
    result,
    auxiliary_carry,
    carry,
    previous_carry=None,
    preserve_carry=False
):

    # Validate result
    if (
        not isinstance(result, int)
        or isinstance(result, bool)
        or not 0 <= result <= 255
    ):
        raise ValueError("Result must be between 00H and FFH.")

    # Validate Auxiliary Carry
    if auxiliary_carry not in (0, 1):
        raise ValueError("Auxiliary Carry must be 0 or 1.")

    # 1. Sign Flag
    sign = 1 if (result & 0x80) else 0

    # 2. Zero Flag
    zero = 1 if result == 0 else 0

    # 3. Auxiliary Carry Flag
    ac = auxiliary_carry

    # 4. Parity Flag (Even Parity)
    parity = 1 if bin(result).count("1") % 2 == 0 else 0

    # 5. Carry Flag
    if preserve_carry:

        if previous_carry not in (0, 1):
            raise ValueError("Previous carry must be 0 or 1.")

        cy = previous_carry

    else:

        if carry not in (0, 1):
            raise ValueError("Carry must be 0 or 1.")

        cy = carry

    return {
        "S": sign,
        "Z": zero,
        "AC": ac,
        "P": parity,
        "CY": cy
    }
