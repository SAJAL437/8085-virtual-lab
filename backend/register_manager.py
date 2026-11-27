
# 8085 Virtual Lab
# Module: Register Pair Management

class RegisterManager:

    VALID_PAIRS = ("BC", "DE", "HL", "SP")

    def __init__(self, cpu_state):

        self.cpu_state = cpu_state
        self.registers = cpu_state["registers"]

        self._validate_cpu_state()

    # Validate CPU state
    def _validate_cpu_state(self):

        required = ["B", "C", "D", "E", "H", "L"]

        for register in required:
            if register not in self.registers:
                raise ValueError(f"Missing register: {register}")

            self._validate_8bit(self.registers[register])

        self._validate_16bit(self.cpu_state["SP"])

    # Validate 8-bit value
    @staticmethod
    def _validate_8bit(value):

        if isinstance(value, bool) or not isinstance(value, int):
            raise TypeError("Register value must be an integer.")

        if not 0 <= value <= 0xFF:
            raise ValueError("Register value must be between 00H and FFH.")

    # Validate 16-bit value
    @staticmethod
    def _validate_16bit(value):

        if isinstance(value, bool) or not isinstance(value, int):
            raise TypeError("Pair value must be an integer.")

        if not 0 <= value <= 0xFFFF:
            raise ValueError("Pair value must be between 0000H and FFFFH.")

    # Get 16-bit register pair
    def get_pair(self, pair):

        pair = pair.upper()

        if pair not in self.VALID_PAIRS:
            raise ValueError("Invalid register pair.")

        if pair == "SP":
            return self.cpu_state["SP"]

        high = self.registers[pair[0]]
        low = self.registers[pair[1]]

        return (high << 8) | low

    # Set 16-bit register pair
    def set_pair(self, pair, value):

        pair = pair.upper()

        if pair not in self.VALID_PAIRS:
            raise ValueError("Invalid register pair.")

        self._validate_16bit(value)

        if pair == "SP":
            self.cpu_state["SP"] = value
            return

        self.registers[pair[0]] = (value >> 8) & 0xFF
        self.registers[pair[1]] = value & 0xFF

    # Increment register pair
    def increment_pair(self, pair):

        current = self.get_pair(pair)
        result = (current + 1) & 0xFFFF

        self.set_pair(pair, result)

        return result

    # Decrement register pair
    def decrement_pair(self, pair):

        current = self.get_pair(pair)
        result = (current - 1) & 0xFFFF

        self.set_pair(pair, result)

        return result

    # Exchange DE and HL pairs
    def exchange_de_hl(self):

        de_value = self.get_pair("DE")
        hl_value = self.get_pair("HL")

        self.set_pair("DE", hl_value)
        self.set_pair("HL", de_value)

        return {
            "DE": self.get_pair("DE"),
            "HL": self.get_pair("HL")
        }
