"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  ReactFlow,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Handle,
  Position,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

/* -------------------------------
   INPUT NODE (User enters number)
--------------------------------*/
function InputNode({ data }: any) {
  return (
    <div style={{ padding: 10, border: "1px solid black", background: "white" }}>
      <strong>Input</strong>

      {/* Input box */}
      <input
        className="nodrag nopan" // VERY IMPORTANT
        type="number"
        value={data.value}
        onChange={(e) => data.setValue(e.target.value)}
        style={{ width: "100%", marginTop: 5 }}
      />

      {/* Output connection point */}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

/* -------------------------------
   OPERATION NODE (+ - * /)
--------------------------------*/
function OperationNode({ data }: any) {
  return (
    <div style={{ padding: 10, border: "1px solid black", background: "white" }}>
      <strong>Operation</strong>

      {/* Dropdown for math operation */}
      <select
        value={data.operation}
        onChange={(e) => data.setOperation(e.target.value)}
        style={{ width: "100%", marginTop: 5 }}
      >
        <option value="+">+</option>
        <option value="-">-</option>
        <option value="*">×</option>
        <option value="/">÷</option>
      </select>

      {/* Two inputs allowed */}
      <Handle type="target" position={Position.Left} id="a" />
      <Handle type="target" position={Position.Top} id="b" />

      {/* Output */}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

/* -------------------------------
   OUTPUT NODE (Shows result)
--------------------------------*/
function OutputNode({ data }: any) {
  return (
    <div style={{ padding: 10, border: "1px solid black", background: "#e6ffe6" }}>
      <strong>Output</strong>

      {/* Display result */}
      <div style={{ marginTop: 5 }}>{data.result}</div>

      {/* Input connection */}
      <Handle type="target" position={Position.Left} />
    </div>
  );
}

/* Register custom nodes */
const nodeTypes = {
  inputNode: InputNode,
  operationNode: OperationNode,
  outputNode: OutputNode,
};

export default function Home() {
  /* -------------------------------
     Store input values
  --------------------------------*/
  const [input1, setInput1] = useState("0");
  const [input2, setInput2] = useState("0");

  /* Store selected operation */
  const [operation, setOperation] = useState("+");

  /* -------------------------------
     Calculate result
  --------------------------------*/
  const calculate = () => {
    const a = Number(input1);
    const b = Number(input2);

    switch (operation) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b !== 0 ? a / b : "Error";
      default:
        return 0;
    }
  };

  /* -------------------------------
     Nodes (Boxes)
  --------------------------------*/
  const [nodes, setNodes] = useState<any>([
    {
      id: "1",
      type: "inputNode",
      position: { x: 50, y: 100 },
      data: {
        value: input1,
        setValue: setInput1, // pass setter
      },
    },

    {
      id: "2",
      type: "inputNode",
      position: { x: 50, y: 250 },
      data: {
        value: input2,
        setValue: setInput2,
      },
    },

    {
      id: "3",
      type: "operationNode",
      position: { x: 300, y: 180 },
      data: {
        operation,
        setOperation,
      },
    },

    {
      id: "4",
      type: "outputNode",
      position: { x: 550, y: 180 },
      data: {
        result: calculate(),
      },
    },
  ]);

  /* -------------------------------
     Connections (Lines)
  --------------------------------*/
  const [edges, setEdges] = useState([
    { id: "e1-3a", source: "1", target: "3", targetHandle: "a" },
    { id: "e2-3b", source: "2", target: "3", targetHandle: "b" },
    { id: "e3-4", source: "3", target: "4" },
  ]);

  /* Update nodes when inputs/operation change */
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === "1") {
          return {
            ...node,
            data: { ...node.data, value: input1 },
          };
        }
        if (node.id === "2") {
          return {
            ...node,
            data: { ...node.data, value: input2 },
          };
        }
        if (node.id === "3") {
          return {
            ...node,
            data: { ...node.data, operation },
          };
        }
        if (node.id === "4") {
          return {
            ...node,
            data: { ...node.data, result: calculate() },
          };
        }
        return node;
      })
    );
  }, [input1, input2, operation]);

  /* Enable dragging */
  const onNodesChange = useCallback(
    (changes: any) => {
      setNodes((nds) => applyNodeChanges(changes, nds));
    },
    []
  );

  const onEdgesChange = useCallback(
    (changes: any) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    []
  );

  /* Allow new connections */
  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes} // IMPORTANT: register custom nodes
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      />
    </div>
  );
}
