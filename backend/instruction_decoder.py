
"""
8085 Instruction Decoder

Converts an 8-bit 8085 opcode into instruction details.
Currently supports the instruction groups implemented
in the simulator's CPU engine.
"""


# 8085 register codes:
# 000 = B, 001 = C, 010 = D, 011 = E
# 100 = H, 101 = L, 110 = M, 111 = A

REGISTER_CODES = {
    0: "B",
    1: "C",
    2: "D",
    3: "E",
    4: "H",
    5: "L",
    6: "M",
    7: "A"
}


# 8085 register-pair codes:
# 00 = BC, 01 = DE, 10 = HL, 11 = SP

REGISTER_PAIR_CODES = {
    0: "B",
    1: "D",
    2: "H",
    3: "SP"
}


def validate_opcode(opcode):
    """Validate an 8-bit opcode."""

    if isinstance(opcode, bool) or not isinstance(opcode, int):
        raise ValueError("Opcode must be an integer.")

    if not 0 <= opcode <= 0xFF:
        raise ValueError("Opcode must be between 00H and FFH.")


def decode_opcode(opcode):
    """
    Decode an 8085 opcode.

    Returns:
        Dictionary containing instruction, operands,
        opcode and instruction length.
    """

    validate_opcode(opcode)

    decoded = {
        "opcode": opcode,
        "opcode_hex": f"{opcode:02X}H",
        "instruction": None,
        "operand_register": None,
        "target_register": None,
        "register_pair": None,
        "length": 1
    }

    # -----------------------------------------
    # ADD r : 80H to 87H
    # -----------------------------------------

    if 0x80 <= opcode <= 0x87:

        register_code = opcode & 0x07

        decoded["instruction"] = "ADD"
        decoded["operand_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # SUB r : 90H to 97H
    # -----------------------------------------

    elif 0x90 <= opcode <= 0x97:

        register_code = opcode & 0x07

        decoded["instruction"] = "SUB"
        decoded["operand_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # INR r
    # -----------------------------------------

    elif opcode & 0xC7 == 0x04:

        register_code = (opcode >> 3) & 0x07

        decoded["instruction"] = "INR"
        decoded["target_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # DCR r
    # -----------------------------------------

    elif opcode & 0xC7 == 0x05:

        register_code = (opcode >> 3) & 0x07

        decoded["instruction"] = "DCR"
        decoded["target_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # ANA r : A0H to A7H
    # -----------------------------------------

    elif 0xA0 <= opcode <= 0xA7:

        register_code = opcode & 0x07

        decoded["instruction"] = "ANA"
        decoded["operand_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # XRA r : A8H to AFH
    # -----------------------------------------

    elif 0xA8 <= opcode <= 0xAF:

        register_code = opcode & 0x07

        decoded["instruction"] = "XRA"
        decoded["operand_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # ORA r : B0H to B7H
    # -----------------------------------------

    elif 0xB0 <= opcode <= 0xB7:

        register_code = opcode & 0x07

        decoded["instruction"] = "ORA"
        decoded["operand_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # CMP r : B8H to BFH
    # -----------------------------------------

    elif 0xB8 <= opcode <= 0xBF:

        register_code = opcode & 0x07

        decoded["instruction"] = "CMP"
        decoded["operand_register"] = REGISTER_CODES[register_code]

    # -----------------------------------------
    # CMA : 2FH
    # -----------------------------------------

    elif opcode == 0x2F:

        decoded["instruction"] = "CMA"

    # -----------------------------------------
    # INX rp
    # -----------------------------------------

    elif opcode in (0x03, 0x13, 0x23, 0x33):

        pair_code = (opcode >> 4) & 0x03

        decoded["instruction"] = "INX"
        decoded["register_pair"] = REGISTER_PAIR_CODES[pair_code]
        decoded["operand_register"] = REGISTER_PAIR_CODES[pair_code]

    # -----------------------------------------
    # DCX rp
    # -----------------------------------------

    elif opcode in (0x0B, 0x1B, 0x2B, 0x3B):

        pair_code = (opcode >> 4) & 0x03

        decoded["instruction"] = "DCX"
        decoded["register_pair"] = REGISTER_PAIR_CODES[pair_code]
        decoded["operand_register"] = REGISTER_PAIR_CODES[pair_code]

    # -----------------------------------------
    # XCHG : EBH
    # -----------------------------------------

    elif opcode == 0xEB:

        decoded["instruction"] = "XCHG"

    # -----------------------------------------
    # Unsupported opcode
    # -----------------------------------------

    else:

        raise ValueError(
            f"Unsupported 8085 opcode: {opcode:02X}H"
        )

    return decoded
