"use client";

import { useMemo, useSyncExternalStore } from "react";

export type SupplierNotes = Record<string, string>;

interface Workspace {
	notes: SupplierNotes;
}

const storageKey = "goulash:suppliers:v1";
const emptyNotes: SupplierNotes = {};
const changed = new Event(storageKey);
let fallback = "";
let storageFailed = false;

function readWorkspace() {
	if (storageFailed) {
		return fallback;
	}
	try {
		return window.localStorage.getItem(storageKey) ?? fallback;
	} catch {
		return fallback;
	}
}

function subscribe(listener: () => void) {
	window.addEventListener("storage", listener);
	window.addEventListener(storageKey, listener);
	return () => {
		window.removeEventListener("storage", listener);
		window.removeEventListener(storageKey, listener);
	};
}

function parse(raw: string): Workspace {
	try {
		const value = JSON.parse(raw) as Partial<Workspace> | null;
		// Keep any fields from earlier versions when writing notes.
		return { ...value, notes: value?.notes ?? {} };
	} catch {
		return { notes: {} };
	}
}

export function useSupplierNotes() {
	const snapshot = useSyncExternalStore(subscribe, readWorkspace, () => "");
	return useMemo(
		() => (snapshot ? parse(snapshot).notes : emptyNotes),
		[snapshot]
	);
}

export function saveNote(id: string, value: string) {
	const workspace = parse(readWorkspace());
	if (value) {
		workspace.notes[id] = value;
	} else {
		delete workspace.notes[id];
	}
	fallback = JSON.stringify(workspace);
	try {
		window.localStorage.setItem(storageKey, fallback);
	} catch {
		storageFailed = true;
	}
	window.dispatchEvent(changed);
}
