/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

// Shared mutable state read/written by multiple feature modules.
// Using a plain object so imports get a live reference, not a snapshot.

export const state = {
    lastShot: 0,  // ms timestamp of last railgun fire
    lastDash: 0,  // ms timestamp of last dash
};
