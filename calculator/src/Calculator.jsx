import { useState } from "react";
import "./Calculator.css";

export default function Calculator() {
  const [currentInput, setCurrentInput] = useState("");
  const [display, setDisplay] = useState("0");
  const [isError, setIsError] = useState(false);

  const appendNumber = (number) => {
    setIsError(false); // clear error if typing again
    setCurrentInput((prev) => {
      const updated =
        prev === "0" && number !== "." ? number : prev + number;
      setDisplay(updated);
      return updated;
    });
  };

  const appendOperator = (operator) => {
    setIsError(false);
    setCurrentInput((prev) => {
      if (prev === "") return prev;
      let updated = prev;
      const lastChar = prev.slice(-1);
      if ("+-*/".includes(lastChar)) {
        updated = prev.slice(0, -1);
      }
      updated += operator;
      setDisplay(updated);
      return updated;
    });
  };

  const clearDisplay = () => {
    setCurrentInput("");
    setDisplay("0");
    setIsError(false);
  };

  const calculate = () => {
    try {
      const result = eval(currentInput);

      if (!isFinite(result)) {
        setDisplay("Error !!! Can't divide with (0)");
        setIsError(true);
        setCurrentInput("");
      } else {
        setDisplay(result.toString());
        setIsError(false);
        setCurrentInput(result.toString());
      }
    // eslint-disable-next-line no-unused-vars
    } catch (e) {
      setDisplay("Error");
      setIsError(true);
      setCurrentInput("");
    }
  };

  return (
    <div className="calculator">
      <div className={`display ${isError ? "error" : ""}`}>
        {display}
      </div>
      <div className="buttons">
        <button className="clear" onClick={clearDisplay}>C</button>
        <button className="divide" onClick={() => appendOperator("/")}>÷</button>
        <button className="multi" onClick={() => appendOperator("*")}>×</button>

        <button onClick={() => appendNumber("7")}>7</button>
        <button onClick={() => appendNumber("8")}>8</button>
        <button onClick={() => appendNumber("9")}>9</button>
        <button className="minus" onClick={() => appendOperator("-")}>−</button>

        <button onClick={() => appendNumber("4")}>4</button>
        <button onClick={() => appendNumber("5")}>5</button>
        <button onClick={() => appendNumber("6")}>6</button>
        <button className="plus" onClick={() => appendOperator("+")}>+</button>

        <button onClick={() => appendNumber("1")}>1</button>
        <button onClick={() => appendNumber("2")}>2</button>
        <button onClick={() => appendNumber("3")}>3</button>
        <button className="dot" onClick={() => appendNumber(".")}>.</button>

        <button className="equals" onClick={calculate}>=</button>
        <button
          onClick={() => appendNumber("0")}
          style={{ gridColumn: "span 2" }}
        >
          0
        </button>
      </div>
    </div>
  );
};
