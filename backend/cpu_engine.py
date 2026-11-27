
from arithmetic import add, sub, inr, dcr
from flags import calculate_flags
from logical import ana, ora, xra, cma, cmp
from register_manager import RegisterManager


def create_cpu_state():

    return {
        "registers": {
            "A": 0, "B": 0, "C": 0,
            "D": 0, "E": 0, "H": 0, "L": 0
        },

        "flags": {
            "S": 0, "Z": 0, "AC": 0,
            "P": 0, "CY": 0
        },

        "PC": 0x2000,
        "SP": 0xFFFE
    }


def execute_instruction(
    cpu_state,
    instruction,
    operand_register="B",
    target_register="A",
    update_pc=True,
    memory=None
):

    instruction = instruction.upper()

    registers = cpu_state["registers"]
    flags = cpu_state["flags"]

    valid_registers = ["A", "B", "C", "D", "E", "H", "L"]

    result = None
    memory_address = None

    # -----------------------------------------
    # MEMORY OPERAND HELPER
    # M = Memory[HL]
    # -----------------------------------------

    def get_hl_address():

        return (registers["H"] << 8) | registers["L"]

    def get_operand_value(register):

        nonlocal memory_address

        if register == "M":

            if memory is None:
                raise ValueError(
                    "Memory object is required for M operand."
                )

            memory_address = get_hl_address()

            return memory.read(memory_address)

        if register not in valid_registers:
            raise ValueError("Invalid operand register.")

        return registers[register]

    def set_target_value(register, value):

        nonlocal memory_address

        if register == "M":

            if memory is None:
                raise ValueError(
                    "Memory object is required for M operand."
                )

            memory_address = get_hl_address()

            memory.write(memory_address, value)

        else:

            if register not in valid_registers:
                raise ValueError("Invalid target register.")

            registers[register] = value

    # -----------------------------------------
    # 1. ADD
    # -----------------------------------------

    if instruction == "ADD":

        operand = get_operand_value(operand_register)

        operation = add(registers["A"], operand)

        result = operation["result"]

        registers["A"] = result

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"]
            )
        )

    # -----------------------------------------
    # 2. SUB
    # -----------------------------------------

    elif instruction == "SUB":

        operand = get_operand_value(operand_register)

        operation = sub(registers["A"], operand)

        result = operation["result"]

        registers["A"] = result

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"]
            )
        )

    # -----------------------------------------
    # 3. INR
    # -----------------------------------------

    elif instruction == "INR":

        value = get_operand_value(target_register)

        operation = inr(value)

        result = operation["result"]

        set_target_value(target_register, result)

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"],
                previous_carry=flags["CY"],
                preserve_carry=True
            )
        )

    # -----------------------------------------
    # 4. DCR
    # -----------------------------------------

    elif instruction == "DCR":

        value = get_operand_value(target_register)

        operation = dcr(value)

        result = operation["result"]

        set_target_value(target_register, result)

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"],
                previous_carry=flags["CY"],
                preserve_carry=True
            )
        )

    # -----------------------------------------
    # 5. ANA
    # -----------------------------------------

    elif instruction == "ANA":

        operand = get_operand_value(operand_register)

        operation = ana(registers["A"], operand)

        result = operation["result"]

        registers["A"] = result

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"]
            )
        )

    # -----------------------------------------
    # 6. ORA
    # -----------------------------------------

    elif instruction == "ORA":

        operand = get_operand_value(operand_register)

        operation = ora(registers["A"], operand)

        result = operation["result"]

        registers["A"] = result

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"]
            )
        )

    # -----------------------------------------
    # 7. XRA
    # -----------------------------------------

    elif instruction == "XRA":

        operand = get_operand_value(operand_register)

        operation = xra(registers["A"], operand)

        result = operation["result"]

        registers["A"] = result

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"]
            )
        )

    # -----------------------------------------
    # 8. CMA
    # -----------------------------------------

    elif instruction == "CMA":

        operation = cma(registers["A"])

        result = operation["result"]

        registers["A"] = result

        # CMA does not affect flags.

    # -----------------------------------------
    # 9. CMP
    # -----------------------------------------

    elif instruction == "CMP":

        operand = get_operand_value(operand_register)

        operation = cmp(registers["A"], operand)

        result = operation["result"]

        # CMP updates flags but does not change A.

        flags.update(
            calculate_flags(
                result,
                operation["auxiliary_carry"],
                operation["carry"]
            )
        )

    # -----------------------------------------
    # 10. INX AND DCX
    # -----------------------------------------

    elif instruction in ("INX", "DCX"):

        pair_mapping = {
            "B": "BC",
            "D": "DE",
            "H": "HL",
            "SP": "SP"
        }

        if operand_register not in pair_mapping:
            raise ValueError(
                "INX/DCX supports only B, D, H or SP."
            )

        pair_manager = RegisterManager(cpu_state)

        pair = pair_mapping[operand_register]

        if instruction == "INX":

            result = pair_manager.increment_pair(pair)

        else:

            result = pair_manager.decrement_pair(pair)

        # INX/DCX do not affect flags.

    # -----------------------------------------
    # 11. XCHG
    # -----------------------------------------

    elif instruction == "XCHG":

        pair_manager = RegisterManager(cpu_state)

        result = pair_manager.exchange_de_hl()

        # XCHG does not affect flags.

    # -----------------------------------------
    # 12. INVALID INSTRUCTION
    # -----------------------------------------

    else:

        raise ValueError(
            f"Unsupported instruction: {instruction}"
        )

    # -----------------------------------------
    # PROGRAM COUNTER UPDATE
    # -----------------------------------------

    if update_pc:

        cpu_state["PC"] = (
            cpu_state["PC"] + 1
        ) & 0xFFFF

    # -----------------------------------------
    # RETURN CPU STATE
    # -----------------------------------------

    return {
        "registers": registers,
        "flags": flags,
        "PC": cpu_state["PC"],
        "SP": cpu_state["SP"],
        "instruction": instruction,
        "result": result,
        "memory_address": memory_address
    }
