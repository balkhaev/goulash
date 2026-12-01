"use client";

import type { Supplier } from "@goulash/api/suppliers/model";
import { useMemo, useSyncExternalStore } from "react";

interface Workspace {
	notes: Record<string, string>;
	saved: Record<string, Supplier>;
}

const storageKey = "goulash:suppliers:v1";
const emptyWorkspace: Workspace = { notes: {}, saved: {} };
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
		return {
			notes: value?.notes ?? {},
			saved: value?.saved ?? {},
		};
	} catch {
		return emptyWorkspace;
	}
}

export function useSupplierWorkspace() {
	const snapshot = useSyncExternalStore(subscribe, readWorkspace, () => "");
	return useMemo(() => parse(snapshot), [snapshot]);
}

function update(edit: (workspace: Workspace) => void) {
	const workspace = parse(readWorkspace());
	edit(workspace);
	fallback = JSON.stringify(workspace);
	try {
		window.localStorage.setItem(storageKey, fallback);
	} catch {
		storageFailed = true;
	}
	window.dispatchEvent(changed);
}

export function toggleSaved(supplier: Supplier) {
	update(({ saved }) => {
		if (Object.hasOwn(saved, supplier.id)) {
			delete saved[supplier.id];
			return;
		}
		saved[supplier.id] = supplier;
	});
}

export function saveNote(id: string, value: string) {
	update(({ notes }) => {
		if (value) {
			notes[id] = value;
			return;
		}
		delete notes[id];
	});
}
