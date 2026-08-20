"use client";

import { useEffect, useRef, useState } from "react";

type ColumnKey = "todo" | "doing" | "done";

type ConfettiPiece = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  xOffset: number;
  rotation: number;
};

type Character = {
  id: string;
  name: string;
  image: string;
  species: string;
};

type Task = {
  id: string;
  title: string;
  detail: string;
  characterId: string;
  characterName: string;
  characterImage: string;
};

const initialColumns: Record<ColumnKey, Task[]> = {
  todo: [
    {
      id: "task-1",
      title: "Outline sprint goals",
      detail: "Define the main deliverables for the next release.",
      characterId: "1",
      characterName: "Rick Sanchez",
      characterImage: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
    },
    {
      id: "task-2",
      title: "Create onboarding flow",
      detail: "Draft the new user journey for first-time visitors.",
      characterId: "2",
      characterName: "Morty Smith",
      characterImage: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
    },
  ],
  doing: [
    {
      id: "task-3",
      title: "Build dashboard widgets",
      detail: "Finish the analytics cards and KPI summary layout.",
      characterId: "3",
      characterName: "Summer Smith",
      characterImage: "https://rickandmortyapi.com/api/character/avatar/3.jpeg",
    },
  ],
  done: [
    {
      id: "task-4",
      title: "Set up project board",
      detail: "Create the three-column workflow and task structure.",
      characterId: "4",
      characterName: "Beth Smith",
      characterImage: "https://rickandmortyapi.com/api/character/avatar/4.jpeg",
    },
    {
      id: "task-5",
      title: "Review accessibility",
      detail: "Check contrast, focus states, and heading hierarchy.",
      characterId: "5",
      characterName: "Jerry Smith",
      characterImage: "https://rickandmortyapi.com/api/character/avatar/5.jpeg",
    },
  ],
};

const columns: { key: ColumnKey; title: string; dot: string }[] = [
  { key: "todo", title: "To Do", dot: "bg-sky-500" },
  { key: "doing", title: "Doing", dot: "bg-amber-500" },
  { key: "done", title: "Done", dot: "bg-emerald-500" },
];

const createTaskId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;

async function fetchCharacters(): Promise<Character[]> {
  const response = await fetch("https://rickandmortyapi.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: `
        query {
          characters(page: 1) {
            results {
              id
              name
              image
              species
            }
          }
        }
      `,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to load Rick and Morty characters.");
  }

  const data = await response.json();

  if (data.errors?.length) {
    throw new Error(data.errors[0].message ?? "Unable to load Rick and Morty characters.");
  }

  return data.data?.characters?.results ?? [];
}

function ConfettiBurst({ pieces }: { pieces: ConfettiPiece[] }) {
  if (pieces.length === 0) {
    return null;
  }

  return (
    <div className="confetti-layer">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            background: piece.color,
            ["--confetti-x" as string]: `${piece.xOffset}px`,
            ["--confetti-rotation" as string]: `${piece.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const [board, setBoard] = useState<Record<ColumnKey, Task[]>>(initialColumns);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(true);
  const [characterError, setCharacterError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<
    Record<ColumnKey, { title: string; detail: string; characterId: string }>
  >({
    todo: { title: "", detail: "", characterId: "1" },
    doing: { title: "", detail: "", characterId: "2" },
    done: { title: "", detail: "", characterId: "3" },
  });
  const [draggedTask, setDraggedTask] = useState<{ id: string; from: ColumnKey } | null>(null);
  const [confettiBurst, setConfettiBurst] = useState<ConfettiPiece[]>([]);
  const celebrationTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (celebrationTimeoutRef.current !== null) {
        window.clearTimeout(celebrationTimeoutRef.current);
      }
    };
  }, []);

  const triggerCelebration = () => {
    if (typeof window === "undefined") {
      return;
    }

    const colors = ["#f59e0b", "#10b981", "#38bdf8", "#f472b6", "#a78bfa", "#f87171"];

    if (celebrationTimeoutRef.current !== null) {
      window.clearTimeout(celebrationTimeoutRef.current);
    }

    const pieces = Array.from({ length: 28 }, (_, index) => ({
      id: Date.now() + index,
      left: 8 + Math.random() * 84,
      delay: Number((Math.random() * 0.2).toFixed(2)),
      duration: Number((1.2 + Math.random() * 0.9).toFixed(2)),
      color: colors[index % colors.length],
      xOffset: Number((Math.random() * 260 - 130).toFixed(2)),
      rotation: Number((Math.random() * 360 - 180).toFixed(2)),
    }));

    setConfettiBurst([]);
    window.requestAnimationFrame(() => {
      setConfettiBurst(pieces);
      celebrationTimeoutRef.current = window.setTimeout(() => setConfettiBurst([]), 1800);
    });
  };

  useEffect(() => {
    let active = true;

    fetchCharacters()
      .then((fetchedCharacters) => {
        if (!active) {
          return;
        }

        setCharacters(fetchedCharacters);
        setDrafts((currentDrafts) => {
          const fallbackCharacterId = fetchedCharacters[0]?.id ?? "1";

          return {
            todo: { ...currentDrafts.todo, characterId: currentDrafts.todo.characterId || fallbackCharacterId },
            doing: { ...currentDrafts.doing, characterId: currentDrafts.doing.characterId || fallbackCharacterId },
            done: { ...currentDrafts.done, characterId: currentDrafts.done.characterId || fallbackCharacterId },
          };
        });
      })
      .catch((error: Error) => {
        if (active) {
          setCharacterError(error.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingCharacters(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const moveTask = (taskId: string, targetColumn: ColumnKey) => {
    const sourceColumn = (Object.keys(board) as ColumnKey[]).find((columnKey) =>
      board[columnKey].some((task) => task.id === taskId),
    );

    if (!sourceColumn || sourceColumn === targetColumn) {
      return;
    }

    const taskToMove = board[sourceColumn].find((task) => task.id === taskId);

    if (!taskToMove) {
      return;
    }

    setBoard((currentBoard) => ({
      ...currentBoard,
      [sourceColumn]: currentBoard[sourceColumn].filter((task) => task.id !== taskId),
      [targetColumn]: [...currentBoard[targetColumn], taskToMove],
    }));
  };

  const addTask = (columnKey: ColumnKey) => {
    const title = drafts[columnKey].title.trim();
    const selectedCharacter =
      characters.find((character) => character.id === drafts[columnKey].characterId) ?? characters[0];

    if (!title || !selectedCharacter) {
      return;
    }

    const newTask: Task = {
      id: createTaskId(),
      title,
      detail: drafts[columnKey].detail.trim() || "No description yet.",
      characterId: selectedCharacter.id,
      characterName: selectedCharacter.name,
      characterImage: selectedCharacter.image,
    };

    setBoard((currentBoard) => ({
      ...currentBoard,
      [columnKey]: [newTask, ...currentBoard[columnKey]],
    }));

    setDrafts((currentDrafts) => ({
      ...currentDrafts,
      [columnKey]: { title: "", detail: "", characterId: selectedCharacter.id },
    }));
  };

  const deleteTask = (columnKey: ColumnKey, taskId: string) => {
    setBoard((currentBoard) => ({
      ...currentBoard,
      [columnKey]: currentBoard[columnKey].filter((task) => task.id !== taskId),
    }));
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <ConfettiBurst pieces={confettiBurst} />

        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
              Workflow
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Product Roadmap
            </h1>
          </div>
        </header>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Character roster</h2>
            {loadingCharacters ? (
              <span className="text-sm text-slate-500">Loading…</span>
            ) : null}
          </div>

          {characterError ? (
            <p className="text-sm text-red-600">{characterError}</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {characters.map((character) => (
                <div key={character.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={character.image}
                    alt={character.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{character.name}</p>
                    <p className="text-xs text-slate-500">{character.species}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          {columns.map((column) => (
            <div
              key={column.key}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-100"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const taskId = event.dataTransfer.getData("text/plain") || draggedTask?.id;

                if (taskId) {
                  moveTask(taskId, column.key);

                  if (column.key === "done") {
                    triggerCelebration();
                  }
                }

                setDraggedTask(null);
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex h-3 w-3 rounded-full ${column.dot}`} />
                  <h2 className="text-lg font-semibold text-slate-800">{column.title}</h2>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                  {board[column.key].length}
                </span>
              </div>

              <div className="space-y-3">
                {board[column.key].map((task) => (
                  <article
                    key={task.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", task.id);
                      setDraggedTask({ id: task.id, from: column.key });
                    }}
                    onDragEnd={() => setDraggedTask(null)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-800">{task.title}</h3>
                      <button
                        type="button"
                        onClick={() => deleteTask(column.key, task.id)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:text-red-600"
                        aria-label={`Delete ${task.title}`}
                      >
                        Delete
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{task.detail}</p>

                    <div className="mt-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2">
                      <img
                        src={task.characterImage}
                        alt={task.characterName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs uppercase tracking-[0.12em] text-slate-400">Assigned</div>
                        <div className="text-sm font-medium text-slate-700">{task.characterName}</div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
                <input
                  value={drafts[column.key].title}
                  onChange={(event) =>
                    setDrafts((currentDrafts) => ({
                      ...currentDrafts,
                      [column.key]: {
                        ...currentDrafts[column.key],
                        title: event.target.value,
                      },
                    }))
                  }
                  placeholder="Task title"
                  className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                />
                <textarea
                  value={drafts[column.key].detail}
                  onChange={(event) =>
                    setDrafts((currentDrafts) => ({
                      ...currentDrafts,
                      [column.key]: {
                        ...currentDrafts[column.key],
                        detail: event.target.value,
                      },
                    }))
                  }
                  placeholder="Add details"
                  rows={3}
                  className="mb-2 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                />
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
                  Character
                </label>
                <select
                  value={drafts[column.key].characterId}
                  onChange={(event) =>
                    setDrafts((currentDrafts) => ({
                      ...currentDrafts,
                      [column.key]: {
                        ...currentDrafts[column.key],
                        characterId: event.target.value,
                      },
                    }))
                  }
                  disabled={characters.length === 0}
                  className="mb-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sky-400 disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  {characters.length === 0 ? (
                    <option value="">Loading characters…</option>
                  ) : (
                    characters.map((character) => (
                      <option key={character.id} value={character.id}>
                        {character.name}
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => addTask(column.key)}
                  disabled={characters.length === 0}
                  className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  + Add card
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
