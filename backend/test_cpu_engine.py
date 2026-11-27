
from cpu_engine import create_cpu_state, execute_instruction


# Initialize CPU
cpu = create_cpu_state()

# Set initial register values
cpu["registers"]["A"] = 0x25
cpu["registers"]["B"] = 0x15

# Execute ADD B
result = execute_instruction(cpu, "ADD", operand_register="B")

print("\n--- ADD B TEST ---")
print("Accumulator:", hex(result["registers"]["A"]))
print("Flags:", result["flags"])


# Execute SUB B
result = execute_instruction(cpu, "SUB", operand_register="B")

print("\n--- SUB B TEST ---")
print("Accumulator:", hex(result["registers"]["A"]))
print("Flags:", result["flags"])


# Execute INR B
result = execute_instruction(cpu, "INR", target_register="B")

print("\n--- INR B TEST ---")
print("Register B:", hex(result["registers"]["B"]))
print("Flags:", result["flags"])


# Execute DCR B
result = execute_instruction(cpu, "DCR", target_register="B")

print("\n--- DCR B TEST ---")
print("Register B:", hex(result["registers"]["B"]))
print("Flags:", result["flags"])


print("\nAll instructions executed successfully!")

