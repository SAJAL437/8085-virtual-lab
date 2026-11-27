
from cpu_engine import create_cpu_state
from memory import Memory
from program_runner import ProgramRunner


# =========================================
# TEST 1: STEP EXECUTION
# =========================================

cpu = create_cpu_state()
memory = Memory()

cpu["registers"]["A"] = 10
cpu["registers"]["B"] = 5
cpu["PC"] = 0x2000

memory.write(0x2000, 0x80)  # ADD B
memory.write(0x2001, 0x90)  # SUB B
memory.write(0x2002, 0x76)  # HLT

runner = ProgramRunner(cpu, memory)

result = runner.step()

assert result["instruction"] == "ADD"
assert cpu["registers"]["A"] == 15
assert cpu["PC"] == 0x2001

print("TEST 1 PASS: STEP executes one instruction")


# =========================================
# TEST 2: SECOND STEP
# =========================================

result = runner.step()

assert result["instruction"] == "SUB"
assert cpu["registers"]["A"] == 10
assert cpu["PC"] == 0x2002

print("TEST 2 PASS: Second STEP execution")


# =========================================
# TEST 3: HLT INSTRUCTION
# =========================================

result = runner.step()

assert result["instruction"] == "HLT"
assert runner.halted is True
assert cpu["PC"] == 0x2003

print("TEST 3 PASS: HLT stops execution")


# =========================================
# TEST 4: NO EXECUTION AFTER HLT
# =========================================

result = runner.step()

assert result["status"] == "HALTED"
assert cpu["PC"] == 0x2003

print("TEST 4 PASS: Execution stopped after HLT")


# =========================================
# TEST 5: EXECUTION HISTORY
# =========================================

history = runner.get_history()

assert len(history) == 3
assert history[0]["instruction"] == "ADD"
assert history[1]["instruction"] == "SUB"
assert history[2]["instruction"] == "HLT"

print("TEST 5 PASS: Execution history")


# =========================================
# TEST 6: AUTOMATIC RUN
# =========================================

cpu2 = create_cpu_state()
memory2 = Memory()

cpu2["registers"]["A"] = 10
cpu2["registers"]["B"] = 5
cpu2["PC"] = 0x3000

memory2.write(0x3000, 0x80)  # ADD B
memory2.write(0x3001, 0x90)  # SUB B
memory2.write(0x3002, 0x04)  # INR B
memory2.write(0x3003, 0x05)  # DCR B
memory2.write(0x3004, 0x2F)  # CMA
memory2.write(0x3005, 0x76)  # HLT

runner2 = ProgramRunner(cpu2, memory2)

summary = runner2.run(max_steps=20)

assert summary["halted"] is True
assert summary["reason"] == "HLT"
assert summary["steps_executed"] == 6

assert cpu2["registers"]["A"] == 0xF5
assert cpu2["registers"]["B"] == 5
assert cpu2["PC"] == 0x3006

print("TEST 6 PASS: Automatic RUN execution")


# =========================================
# TEST 7: MAX STEPS SAFETY
# =========================================

cpu3 = create_cpu_state()
memory3 = Memory()

cpu3["PC"] = 0x4000

memory3.write(0x4000, 0x04)  # INR B
memory3.write(0x4001, 0x04)  # INR B
memory3.write(0x4002, 0x04)  # INR B

runner3 = ProgramRunner(cpu3, memory3)

summary = runner3.run(max_steps=2)

assert summary["halted"] is False
assert summary["reason"] == "MAX_STEPS_REACHED"
assert summary["steps_executed"] == 2
assert cpu3["registers"]["B"] == 2

print("TEST 7 PASS: Maximum step safety")


print("\nALL PROGRAM RUNNER TESTS PASSED!")
