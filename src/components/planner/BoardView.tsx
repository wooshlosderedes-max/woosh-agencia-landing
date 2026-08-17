"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  ConnectionMode,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PILL_COLORS, type BoardData, type PillColor, type StickyNoteData } from "@/lib/planner/types";
import { updatePage } from "@/lib/planner/actions";
import { StickyNoteNode } from "./StickyNoteNode";
import { Button } from "./Button";
import styles from "./BoardView.module.css";

type FlowNode = Node<StickyNoteData, "stickyNote">;

interface BoardViewProps {
  pageId: string;
  boardData: BoardData;
  isAdmin: boolean;
}

type SaveStatus = "idle" | "saving" | "saved";

export function BoardView({ pageId, boardData, isAdmin }: BoardViewProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>(
    boardData.nodes as unknown as FlowNode[]
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(boardData.edges as unknown as Edge[]);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Referencias a los arrays ORIGINALES (no un booleano "primera vez") — un
  // booleano no sobrevive al doble-invoke de efectos de React Strict Mode en
  // dev (mount → cleanup → remount reales), lo que disparaba un guardado
  // espurio que pisaba el board con datos vacíos. Comparar por identidad de
  // referencia contra los arrays iniciales es correcto sin importar cuántas
  // veces se re-ejecute el efecto antes de que haya un cambio real.
  const initialNodesRef = useRef(nodes);
  const initialEdgesRef = useRef(edges);

  useEffect(() => {
    if (nodes === initialNodesRef.current && edges === initialEdgesRef.current) {
      return;
    }
    setStatus("saving");
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      await updatePage(pageId, {
        board_data: {
          nodes: nodes.map((node) => ({
            id: node.id,
            type: "stickyNote",
            position: node.position,
            data: node.data,
          })),
          edges: edges.map((edge) => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
            targetHandle: edge.targetHandle,
          })),
        },
      });
      setStatus("saved");
    }, 800);
    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [nodes, edges, pageId]);

  const handleTextChange = useCallback(
    (id: string, text: string) => {
      setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, data: { ...n.data, text } } : n)));
    },
    [setNodes]
  );

  const handleColorChange = useCallback(
    (id: string, color: PillColor) => {
      setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, data: { ...n.data, color } } : n)));
    },
    [setNodes]
  );

  const handleDelete = useCallback(
    (id: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== id));
      setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id));
    },
    [setNodes, setEdges]
  );

  const onConnect = useCallback(
    (connection: Connection) => setEdges((prev) => addEdge(connection, prev)),
    [setEdges]
  );

  function handleAddNote() {
    const id = crypto.randomUUID();
    const newNode: FlowNode = {
      id,
      type: "stickyNote",
      position: { x: 120 + Math.random() * 240, y: 100 + Math.random() * 200 },
      data: { text: "", color: PILL_COLORS[nodes.length % PILL_COLORS.length] },
    };
    setNodes((prev) => [...prev, newNode]);
  }

  // Memoizado: pasar un objeto nodeTypes nuevo en cada render hace que React
  // Flow remonte el nodo custom constantemente, lo que le impide terminar de
  // medir la posición de los handles — y sin esa medición no dibuja los edges.
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      stickyNote: (props) => (
        <StickyNoteNode
          id={props.id}
          data={props.data as StickyNoteData}
          editable={isAdmin}
          onTextChange={handleTextChange}
          onColorChange={handleColorChange}
          onDelete={handleDelete}
        />
      ),
    }),
    [isAdmin, handleTextChange, handleColorChange, handleDelete]
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        {isAdmin && (
          <Button variant="small" onClick={handleAddNote}>
            + Nota
          </Button>
        )}
        {isAdmin && (
          <span className={styles.status}>
            {status === "saving" && "Guardando…"}
            {status === "saved" && "Guardado ✓"}
          </span>
        )}
      </div>
      <div className={styles.canvas}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={isAdmin ? onNodesChange : undefined}
          onEdgesChange={isAdmin ? onEdgesChange : undefined}
          onConnect={isAdmin ? onConnect : undefined}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          nodesDraggable={isAdmin}
          nodesConnectable={isAdmin}
          elementsSelectable={isAdmin}
          fitView
        >
          <Background gap={20} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}
