"use client";

import { useReducer } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ACTIONS = {
  ADD_DIGIT: "add-digit",
  CHOOSE_OPERATION: "choose-operation",
  CLEAR: "clear",
  EVALUATE: "evaluate",
  TOGGLE_SIGN: "toggle-sign",
  PERCENTAGE: "percentage",
};

function reducer(state, { type, payload }) {
  switch (type) {
    case ACTIONS.ADD_DIGIT:
      if (state.overwrite) {
        return {
          ...state,
          currentOperand: payload.digit,
          overwrite: false,
        };
      }
      if (payload.digit === "0" && state.currentOperand === "0") {
        return state;
      }
      if (payload.digit === "." && state.currentOperand?.includes(".")) {
        return state;
      }
      if (state.currentOperand?.length >= 15) return state;
      return {
        ...state,
        currentOperand: `${state.currentOperand || ""}${payload.digit}`,
      };

    case ACTIONS.CHOOSE_OPERATION:
      if (state.currentOperand == null && state.previousOperand == null) {
        return state;
      }

      if (state.currentOperand == null) {
        return {
          ...state,
          operation: payload.operation,
        };
      }

      if (state.previousOperand == null) {
        return {
          ...state,
          operation: payload.operation,
          previousOperand: state.currentOperand,
          currentOperand: null,
        };
      }

      const evaluationResult = evaluate(state);
      return {
        ...state,
        previousOperand: evaluationResult,
        operation: payload.operation,
        currentOperand: null,
        overwrite: evaluationResult === "Error",
      };

    case ACTIONS.CLEAR:
      return {};

    case ACTIONS.TOGGLE_SIGN:
      if (state.currentOperand == null || state.currentOperand === "0") return state;
      return {
        ...state,
        currentOperand: (parseFloat(state.currentOperand) * -1).toString(),
      };

    case ACTIONS.PERCENTAGE:
      if (state.currentOperand == null) return state;
      return {
        ...state,
        currentOperand: (parseFloat(state.currentOperand) / 100).toString(),
      };

    case ACTIONS.EVALUATE:
      if (
        state.operation == null ||
        state.currentOperand == null ||
        state.previousOperand == null
      ) {
        return state;
      }

      const result = evaluate(state);
      return {
        ...state,
        overwrite: true,
        previousOperand: null,
        operation: null,
        currentOperand: result,
      };
    
    default:
        return state;
  }
}

function evaluate({ currentOperand, previousOperand, operation }) {
  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);
  if (isNaN(prev) || isNaN(current)) return "";
  let computation = 0;
  switch (operation) {
    case "+":
      computation = prev + current;
      break;
    case "-":
      computation = prev - current;
      break;
    case "×":
      computation = prev * current;
      break;
    case "÷":
      if (current === 0) return "Error";
      computation = prev / current;
      break;
  }
  return computation.toString();
}

const INTEGER_FORMATTER = new Intl.NumberFormat("en-us", {
  maximumFractionDigits: 0,
});

function formatOperand(operand) {
  if (operand == null || operand === "") return null;
  if (operand === "Error") return "Error";
  try {
    const [integer, decimal] = operand.split(".");
    if (decimal == null) return INTEGER_FORMATTER.format(BigInt(integer));
    return `${INTEGER_FORMATTER.format(BigInt(integer))}.${decimal}`;
  } catch (e) {
    return operand;
  }
}

export default function Home() {
  const [{ currentOperand, previousOperand, operation }, dispatch] = useReducer(
    reducer,
    {}
  );
  const { toggleTheme } = useTheme();

  const buttonBaseClass = "text-2xl h-16 rounded-xl transition-transform duration-100 ease-in-out active:scale-95 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:ring-2 shadow-md";
  const specialButtonClass = "bg-secondary text-secondary-foreground hover:bg-secondary/80";
  const operatorButtonClass = "bg-accent text-accent-foreground hover:bg-accent/90 text-3xl";
  const numberButtonClass = "bg-primary/60 hover:bg-primary/80 text-primary-foreground";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center selection:bg-accent selection:text-accent-foreground">
      <div className="absolute top-4 right-4">
        <Button onClick={toggleTheme} className="transition-transform duration-100 ease-in-out active:scale-95 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:ring-2 shadow-md">
          Toggle Theme
        </Button>
      </div>
      <Card className="w-full max-w-xs mx-auto shadow-2xl rounded-3xl border-2 overflow-hidden bg-card">
        <div className="p-4 space-y-4">
          <div className="bg-card-foreground text-background rounded-lg p-4 text-right h-28 flex flex-col justify-end">
            <div className="text-background/75 text-xl opacity-75 break-words truncate" aria-live="polite">
              {formatOperand(previousOperand)} {operation}
            </div>
            <div className="text-background text-4xl font-bold break-words truncate" aria-live="polite">
              {formatOperand(currentOperand) || "0"}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <Button onClick={() => dispatch({ type: ACTIONS.CLEAR })} className={cn(buttonBaseClass, specialButtonClass)}>AC</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.TOGGLE_SIGN })} className={cn(buttonBaseClass, specialButtonClass)}>+/-</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.PERCENTAGE })} className={cn(buttonBaseClass, specialButtonClass)}>%</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: { operation: "÷" } })} className={cn(buttonBaseClass, operatorButtonClass)}>÷</Button>

            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "7" } })} className={cn(buttonBaseClass, numberButtonClass)}>7</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "8" } })} className={cn(buttonBaseClass, numberButtonClass)}>8</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "9" } })} className={cn(buttonBaseClass, numberButtonClass)}>9</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: { operation: "×" } })} className={cn(buttonBaseClass, operatorButtonClass)}>×</Button>

            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "4" } })} className={cn(buttonBaseClass, numberButtonClass)}>4</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "5" } })} className={cn(buttonBaseClass, numberButtonClass)}>5</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "6" } })} className={cn(buttonBaseClass, numberButtonClass)}>6</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: { operation: "-" } })} className={cn(buttonBaseClass, operatorButtonClass)}>-</Button>

            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "1" } })} className={cn(buttonBaseClass, numberButtonClass)}>1</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "2" } })} className={cn(buttonBaseClass, numberButtonClass)}>2</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "3" } })} className={cn(buttonBaseClass, numberButtonClass)}>3</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.CHOOSE_OPERATION, payload: { operation: "+" } })} className={cn(buttonBaseClass, operatorButtonClass)}>+</Button>

            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "0" } })} className={cn(buttonBaseClass, numberButtonClass, "col-span-2")}>0</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.ADD_DIGIT, payload: { digit: "." } })} className={cn(buttonBaseClass, numberButtonClass)}>.</Button>
            <Button onClick={() => dispatch({ type: ACTIONS.EVALUATE })} className={cn(buttonBaseClass, operatorButtonClass)}>=</Button>
          </div>
        </div>
      </Card>
    </main>
  );
}
