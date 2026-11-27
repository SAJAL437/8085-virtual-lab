
# 8085 Virtual Lab
# Module: 64 KB Memory Management

class Memory:

    MEMORY_SIZE = 65536
    MAX_ADDRESS = 0xFFFF
    MAX_DATA = 0xFF

    def __init__(self):
        self.memory = [0x00] * self.MEMORY_SIZE

    # Validate 16-bit memory address
    def validate_address(self, address):

        if isinstance(address, bool) or not isinstance(address, int):
            raise TypeError("Address must be an integer.")

        if not 0 <= address <= self.MAX_ADDRESS:
            raise ValueError("Address must be between 0000H and FFFFH.")

    # Validate 8-bit data
    def validate_data(self, data):

        if isinstance(data, bool) or not isinstance(data, int):
            raise TypeError("Data must be an integer.")

        if not 0 <= data <= self.MAX_DATA:
            raise ValueError("Data must be between 00H and FFH.")

    # Write one byte into memory
    def write(self, address, data):

        self.validate_address(address)
        self.validate_data(data)

        self.memory[address] = data

    # Read one byte from memory
    def read(self, address):

        self.validate_address(address)

        return self.memory[address]

    # Load multiple bytes into memory
    def load_program(self, start_address, program):

        if not isinstance(program, (list, tuple)):
            raise TypeError("Program must be a list or tuple.")

        self.validate_address(start_address)

        if start_address + len(program) > self.MEMORY_SIZE:
            raise ValueError("Program exceeds available memory.")

        for offset, data in enumerate(program):
            self.write(start_address + offset, data)

    # Clear entire memory
    def clear(self):

        self.memory = [0x00] * self.MEMORY_SIZE

    # Display memory contents
    def display(self, start_address, count=16):

        self.validate_address(start_address)

        if isinstance(count, bool) or not isinstance(count, int):
            raise TypeError("Count must be an integer.")

        if count < 0 or start_address + count > self.MEMORY_SIZE:
            raise ValueError("Invalid memory display range.")

        return {
            f"{address:04X}H": f"{self.memory[address]:02X}H"
            for address in range(start_address, start_address + count)
        }
