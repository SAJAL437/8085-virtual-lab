
import tkinter as tk
from tkinter import messagebox

from backend.arithmetic import add, sub, inr, dcr
from backend.flags import calculate_flags


# ==========================================================
# COLOR PALETTE
# ==========================================================

BG = "#0B0F19"
PANEL = "#111827"
BORDER = "#1F2937"
INPUT_BG = "#1F2937"
WHITE = "#F9FAFB"
MUTED = "#9CA3AF"
BLUE = "#38BDF8"
GREEN = "#34D399"
RED = "#F43F5E"
PURPLE = "#C084FC"
YELLOW = "#FBBF24"


# ==========================================================
# MAIN WINDOW
# ==========================================================

root = tk.Tk()
root.title("8085 Arithmetic Simulator - Professional Dashboard")
root.geometry("1120x760")
root.minsize(1024, 700)
root.configure(bg=BG)

carry_flag = 0
flag_labels = {}

register_selection = tk.StringVar(master=root, value="A")


# ==========================================================
# HELPER FUNCTIONS
# ==========================================================

def read_hex(entry, field_name):

    value = entry.get().strip().upper()
    value = value.replace("0X", "").replace("H", "")

    if value == "":
        raise ValueError(f"Please enter {field_name}.")

    try:
        number = int(value, 16)
    except ValueError:
        raise ValueError(
            f"{field_name} must be a valid hexadecimal number."
        )

    if number < 0 or number > 255:
        raise ValueError(
            f"{field_name} must be between 00H and FFH."
        )

    return number


def format_hex(value):
    return f"{value:02X}H"


def update_flags(flags):

    for flag_name, value in flags.items():

        card, value_label = flag_labels[flag_name]

        if value == 1:

            card.config(
                bg="#064E3B",
                highlightbackground=GREEN
            )

            value_label.config(
                text="1",
                fg=GREEN,
                bg="#064E3B"
            )

        else:

            card.config(
                bg=INPUT_BG,
                highlightbackground=BORDER
            )

            value_label.config(
                text="0",
                fg=MUTED,
                bg=INPUT_BG
            )


def add_log(message):

    log_box.config(state="normal")
    log_box.insert(tk.END, "• " + message + "\n")
    log_box.see(tk.END)
    log_box.config(state="disabled")


# ==========================================================
# REGISTER SELECTION
# ==========================================================

def select_register(register):

    register_selection.set(register)

    if register == "A":

        btn_a.config(
            bg=BLUE,
            fg=BG
        )

        btn_b.config(
            bg=INPUT_BG,
            fg=WHITE
        )

    else:

        btn_b.config(
            bg=BLUE,
            fg=BG
        )

        btn_a.config(
            bg=INPUT_BG,
            fg=WHITE
        )


# ==========================================================
# EXECUTION LOGIC
# ==========================================================

def execute_instruction(operation):

    global carry_flag

    try:

        preserve_carry = False
        target_entry = None

        # ======================================
        # ADD AND SUB
        # ======================================

        if operation in ("ADD", "SUB"):

            accumulator = read_hex(
                accumulator_entry,
                "Accumulator A"
            )

            register_b = read_hex(
                register_entry,
                "Register B"
            )

            target_entry = accumulator_entry

            if operation == "ADD":

                data = add(accumulator, register_b)

            else:

                data = sub(accumulator, register_b)

            result = data["result"]
            carry = data["carry"]
            auxiliary_carry = data["auxiliary_carry"]

            explanation = (
                f"{operation}: {format_hex(accumulator)} "
                f"{'+' if operation == 'ADD' else '-'} "
                f"{format_hex(register_b)} = "
                f"{format_hex(result)}"
            )

        # ======================================
        # INR AND DCR
        # ======================================

        elif operation in ("INR", "DCR"):

            selected = register_selection.get()

            if selected == "A":

                target_entry = accumulator_entry

                operand = read_hex(
                    accumulator_entry,
                    "Accumulator A"
                )

            else:

                target_entry = register_entry

                operand = read_hex(
                    register_entry,
                    "Register B"
                )

            if operation == "INR":

                data = inr(operand)

            else:

                data = dcr(operand)

            result = data["result"]

            # INR/DCR do not modify Carry Flag
            carry = None
            preserve_carry = True

            auxiliary_carry = data["auxiliary_carry"]

            explanation = (
                f"{operation} {selected}: "
                f"{format_hex(operand)} "
                f"{'+' if operation == 'INR' else '-'} "
                f"1 = {format_hex(result)}"
            )

        else:
            return

        # ======================================
        # CALCULATE FLAGS
        # ======================================

        flags = calculate_flags(
            result,
            auxiliary_carry,
            carry,
            previous_carry=carry_flag,
            preserve_carry=preserve_carry
        )

        carry_flag = flags["CY"]

        # ======================================
        # UPDATE REGISTER
        # ======================================

        target_entry.delete(0, tk.END)

        target_entry.insert(
            0,
            format_hex(result)[:-1]
        )

        # ======================================
        # DISPLAY RESULT
        # ======================================

        result_value.config(
            text=format_hex(result)
        )

        result_decimal.config(
            text=f"Decimal: {result}"
        )

        instruction_status.config(
            text=f"SUCCESS: {operation} executed cleanly",
            fg=GREEN
        )

        update_flags(flags)

        explanation_label.config(
            text=explanation
        )

        # ======================================
        # EXECUTION LOG
        # ======================================

        add_log(
            f"[{operation}] Result: {format_hex(result)} | "
            f"S:{flags['S']} "
            f"Z:{flags['Z']} "
            f"AC:{flags['AC']} "
            f"P:{flags['P']} "
            f"CY:{flags['CY']}"
        )

    except ValueError as error:

        messagebox.showerror(
            "Validation Error",
            str(error)
        )


# ==========================================================
# RESET SIMULATOR
# ==========================================================

def reset_simulator():

    global carry_flag

    accumulator_entry.delete(0, tk.END)
    accumulator_entry.insert(0, "19")

    register_entry.delete(0, tk.END)
    register_entry.insert(0, "0F")

    carry_flag = 0

    select_register("A")

    result_value.config(text="00H")
    result_decimal.config(text="Decimal: 0")

    instruction_status.config(
        text="System ready. Select an instruction.",
        fg=MUTED
    )

    explanation_label.config(
        text="Awaiting execution command..."
    )

    update_flags({
        "S": 0,
        "Z": 0,
        "AC": 0,
        "P": 0,
        "CY": 0
    })

    log_box.config(state="normal")
    log_box.delete("1.0", tk.END)
    log_box.config(state="disabled")

    add_log("Simulator initialized successfully.")


# ==========================================================
# MAIN DASHBOARD
# ==========================================================

main_container = tk.Frame(
    root,
    bg=BG
)

main_container.pack(
    fill="both",
    expand=True,
    padx=25,
    pady=20
)


# ==========================================================
# HEADER
# ==========================================================

header_frame = tk.Frame(
    main_container,
    bg=BG
)

header_frame.pack(
    fill="x",
    pady=(0, 15)
)

tk.Label(
    header_frame,
    text="8085 MICROPROCESSOR SIMULATOR",
    font=("Segoe UI", 16, "bold"),
    fg=WHITE,
    bg=BG
).pack(side="left")

tk.Label(
    header_frame,
    text=" v2.4 PRO ",
    font=("Segoe UI", 9, "bold"),
    fg=BG,
    bg=BLUE
).pack(side="right", pady=5)


# ==========================================================
# BODY
# ==========================================================

body_frame = tk.Frame(
    main_container,
    bg=BG
)

body_frame.pack(
    fill="both",
    expand=True
)


# ==========================================================
# LEFT COLUMN
# ==========================================================

left_column = tk.Frame(
    body_frame,
    bg=BG
)

left_column.pack(
    side="left",
    fill="both",
    expand=True,
    padx=(0, 10)
)


# ==========================================================
# REGISTER INPUT PANEL
# ==========================================================

input_panel = tk.Frame(
    left_column,
    bg=PANEL,
    highlightbackground=BORDER,
    highlightthickness=1
)

input_panel.pack(
    fill="x",
    pady=(0, 12)
)

input_inner = tk.Frame(
    input_panel,
    bg=PANEL,
    padx=16,
    pady=14
)

input_inner.pack(fill="x")

input_inner.grid_columnconfigure(0, weight=1)
input_inner.grid_columnconfigure(1, weight=1)

tk.Label(
    input_inner,
    text="OPERAND REGISTERS",
    font=("Segoe UI", 10, "bold"),
    fg=BLUE,
    bg=PANEL
).grid(
    row=0,
    column=0,
    columnspan=2,
    sticky="w",
    pady=(0, 10)
)

tk.Label(
    input_inner,
    text="Accumulator (A)",
    font=("Segoe UI", 9, "bold"),
    fg=MUTED,
    bg=PANEL
).grid(
    row=1,
    column=0,
    sticky="w",
    padx=(0, 10)
)

tk.Label(
    input_inner,
    text="Register (B)",
    font=("Segoe UI", 9, "bold"),
    fg=MUTED,
    bg=PANEL
).grid(
    row=1,
    column=1,
    sticky="w"
)


# ACCUMULATOR ENTRY

accumulator_entry = tk.Entry(
    input_inner,
    font=("Consolas", 16, "bold"),
    bg=INPUT_BG,
    fg=WHITE,
    insertbackground=WHITE,
    relief="flat",
    justify="center",
    bd=6
)

accumulator_entry.grid(
    row=2,
    column=0,
    sticky="ew",
    padx=(0, 10),
    pady=6
)

accumulator_entry.insert(0, "19")


# REGISTER B ENTRY

register_entry = tk.Entry(
    input_inner,
    font=("Consolas", 16, "bold"),
    bg=INPUT_BG,
    fg=WHITE,
    insertbackground=WHITE,
    relief="flat",
    justify="center",
    bd=6
)

register_entry.grid(
    row=2,
    column=1,
    sticky="ew",
    pady=6
)

register_entry.insert(0, "0F")


# HEX INFORMATION

tk.Label(
    input_inner,
    text="Hex range: 00H to FFH",
    font=("Segoe UI", 8),
    fg=MUTED,
    bg=PANEL
).grid(
    row=3,
    column=0,
    columnspan=2,
    sticky="w",
    pady=(6, 8)
)


# ==========================================================
# INR / DCR REGISTER SELECTOR
# ==========================================================

selection_frame = tk.Frame(
    input_inner,
    bg=PANEL
)

selection_frame.grid(
    row=4,
    column=0,
    columnspan=2,
    sticky="ew",
    pady=(8, 2)
)

tk.Label(
    selection_frame,
    text="INR / DCR TARGET:",
    font=("Segoe UI", 9, "bold"),
    fg=YELLOW,
    bg=PANEL
).pack(
    side="left",
    padx=(0, 12)
)


btn_a = tk.Button(
    selection_frame,
    text="A",
    width=5,
    font=("Segoe UI", 10, "bold"),
    bg=BLUE,
    fg=BG,
    activebackground=WHITE,
    relief="flat",
    cursor="hand2",
    command=lambda: select_register("A")
)

btn_a.pack(side="left", padx=4)


btn_b = tk.Button(
    selection_frame,
    text="B",
    width=5,
    font=("Segoe UI", 10, "bold"),
    bg=INPUT_BG,
    fg=WHITE,
    activebackground=WHITE,
    relief="flat",
    cursor="hand2",
    command=lambda: select_register("B")
)

btn_b.pack(side="left", padx=4)


# ==========================================================
# EXECUTE INSTRUCTION PANEL
# ==========================================================

operation_panel = tk.Frame(
    left_column,
    bg=BG
)

operation_panel.pack(
    fill="x",
    pady=(0, 12)
)

tk.Label(
    operation_panel,
    text="EXECUTE INSTRUCTION",
    font=("Segoe UI", 10, "bold"),
    fg=WHITE,
    bg=BG
).pack(
    anchor="w",
    pady=(0, 8)
)

btn_grid = tk.Frame(
    operation_panel,
    bg=BG
)

btn_grid.pack(fill="x")


def create_styled_button(parent, text, color, command):

    btn = tk.Button(
        parent,
        text=text,
        font=("Segoe UI", 10, "bold"),
        bg=color,
        fg=BG,
        activebackground=WHITE,
        activeforeground=BG,
        relief="flat",
        cursor="hand2",
        height=2,
        command=command
    )

    btn.bind(
        "<Enter>",
        lambda event: btn.config(bg=WHITE)
    )

    btn.bind(
        "<Leave>",
        lambda event: btn.config(bg=color)
    )

    return btn


for operation, color in [
    ("ADD", BLUE),
    ("SUB", RED),
    ("INR", GREEN),
    ("DCR", PURPLE)
]:

    create_styled_button(
        btn_grid,
        operation,
        color,
        lambda op=operation: execute_instruction(op)
    ).pack(
        side="left",
        expand=True,
        fill="x",
        padx=4
    )


# ==========================================================
# RESULT PANEL
# ==========================================================

result_panel = tk.Frame(
    left_column,
    bg=PANEL,
    highlightbackground=BORDER,
    highlightthickness=1
)

result_panel.pack(
    fill="both",
    expand=True
)

result_inner = tk.Frame(
    result_panel,
    bg=PANEL,
    padx=16,
    pady=20
)

result_inner.pack(
    fill="both",
    expand=True
)

tk.Label(
    result_inner,
    text="ARITHMETIC RESULT",
    font=("Segoe UI", 10, "bold"),
    fg=BLUE,
    bg=PANEL
).pack()

result_value = tk.Label(
    result_inner,
    text="00H",
    font=("Consolas", 38, "bold"),
    fg=GREEN,
    bg=PANEL
)

result_value.pack(pady=(10, 2))

result_decimal = tk.Label(
    result_inner,
    text="Decimal: 0",
    font=("Consolas", 14, "bold"),
    fg=WHITE,
    bg=PANEL
)

result_decimal.pack(pady=(0, 8))

instruction_status = tk.Label(
    result_inner,
    text="System ready. Select an instruction.",
    font=("Segoe UI", 9),
    fg=MUTED,
    bg=PANEL
)

instruction_status.pack()


# ==========================================================
# RIGHT COLUMN
# ==========================================================

right_column = tk.Frame(
    body_frame,
    bg=BG
)

right_column.pack(
    side="right",
    fill="both",
    expand=True,
    padx=(10, 0)
)


# ==========================================================
# CONDITION FLAGS PANEL
# ==========================================================

flags_panel = tk.Frame(
    right_column,
    bg=BG
)

flags_panel.pack(
    fill="x",
    pady=(0, 12)
)

tk.Label(
    flags_panel,
    text="CONDITION FLAGS (S, Z, AC, P, CY)",
    font=("Segoe UI", 10, "bold"),
    fg=WHITE,
    bg=BG
).pack(
    anchor="w",
    pady=(0, 8)
)

flags_row = tk.Frame(
    flags_panel,
    bg=BG
)

flags_row.pack(fill="x")

for flag in ["S", "Z", "AC", "P", "CY"]:

    card = tk.Frame(
        flags_row,
        bg=INPUT_BG,
        highlightbackground=BORDER,
        highlightthickness=1,
        padx=6,
        pady=10
    )

    card.pack(
        side="left",
        expand=True,
        fill="x",
        padx=3
    )

    tk.Label(
        card,
        text=flag,
        font=("Segoe UI", 8, "bold"),
        fg=MUTED,
        bg=INPUT_BG
    ).pack()

    value_label = tk.Label(
        card,
        text="0",
        font=("Consolas", 15, "bold"),
        fg=MUTED,
        bg=INPUT_BG
    )

    value_label.pack(pady=(2, 0))

    flag_labels[flag] = (card, value_label)


# ==========================================================
# EXECUTION DETAILS
# ==========================================================

details_box = tk.Frame(
    right_column,
    bg=PANEL,
    highlightbackground=BORDER,
    highlightthickness=1
)

details_box.pack(
    fill="x",
    pady=(0, 12)
)

details_inner = tk.Frame(
    details_box,
    bg=PANEL,
    padx=16,
    pady=14
)

details_inner.pack(fill="x")

tk.Label(
    details_inner,
    text="EXECUTION DETAILS",
    font=("Segoe UI", 10, "bold"),
    fg=BLUE,
    bg=PANEL
).pack(anchor="w")

explanation_label = tk.Label(
    details_inner,
    text="Awaiting execution command...",
    font=("Segoe UI", 9),
    fg=WHITE,
    bg=PANEL,
    wraplength=440,
    justify="left",
    height=3
)

explanation_label.pack(
    anchor="w",
    pady=(6, 0)
)


# ==========================================================
# LIVE AUDIT LOG
# ==========================================================

history_box = tk.Frame(
    right_column,
    bg=PANEL,
    highlightbackground=BORDER,
    highlightthickness=1
)

history_box.pack(
    fill="both",
    expand=True
)

history_inner = tk.Frame(
    history_box,
    bg=PANEL,
    padx=16,
    pady=14
)

history_inner.pack(
    fill="both",
    expand=True
)

tk.Label(
    history_inner,
    text="LIVE AUDIT LOG",
    font=("Segoe UI", 10, "bold"),
    fg=BLUE,
    bg=PANEL
).pack(
    anchor="w",
    pady=(0, 6)
)

log_box = tk.Text(
    history_inner,
    height=6,
    font=("Consolas", 9),
    bg=BG,
    fg=MUTED,
    relief="flat",
    state="disabled",
    wrap="word",
    bd=4
)

log_box.pack(
    fill="both",
    expand=True
)


# ==========================================================
# FOOTER
# ==========================================================

footer_panel = tk.Frame(
    main_container,
    bg=BG
)

footer_panel.pack(
    fill="x",
    pady=(15, 0)
)

tk.Button(
    footer_panel,
    text="RESET SIMULATOR",
    font=("Segoe UI", 9, "bold"),
    bg=YELLOW,
    fg=BG,
    activebackground=WHITE,
    relief="flat",
    cursor="hand2",
    padx=16,
    pady=8,
    command=reset_simulator
).pack(side="right")


# ==========================================================
# START APPLICATION
# ==========================================================

reset_simulator()

root.mainloop()



