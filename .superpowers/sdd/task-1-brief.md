# Task 1: Delete Tauri Desktop Wrapper

## Task Description

Delete the Tauri desktop wrapper entirely from the project.

## Steps

1. Delete the `src-tauri/` directory (entire directory)
2. Delete `run-tauri.sh`
3. Verify both are gone

## Files to Delete
- `src-tauri/` (entire directory)
- `run-tauri.sh`

## Verification
```bash
ls src-tauri 2>&1 || echo "DELETED OK"
ls run-tauri.sh 2>&1 || echo "DELETED OK"
```
Expected: Both show "No such file or directory" + "DELETED OK"

## Commit
```bash
git add -A
git commit -m "chore: remove Tauri desktop wrapper"
```
