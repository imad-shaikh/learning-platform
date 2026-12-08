---
internalName: "012"
title: "Linux and the Command Line: A Practical Mental Model"
description: "Learn how paths, commands, files, permissions, and processes fit together in a Linux terminal."
pubDate: "August 14 2026"
tags: ["Linux", "SWE", "Beginner"]
---

The command line is a text interface for working with files and programs. It feels intimidating when commands look like a spell, but most follow a simple shape: command, options, then a target. `ls -la project` asks `ls` to list a directory with extra detail.

## Files Are a Tree

Linux starts at `/`. A path such as `/Users/name/project` is absolute; `src/index.ts` is relative to the current directory. `pwd` shows where you are, `ls` shows what is there, and `cd` moves you. Before changing or deleting anything, check `pwd` and list the target.

## Small Commands, Clear Jobs

Use `mkdir` to create a directory, `cp` to copy, `mv` to move or rename, and `less` to read a large file. `rg` or `grep` searches text, while `tail -f` follows a log as it changes. Learn `command --help` instead of trying to memorize every flag.

## Permissions and Processes

Files have read, write, and execute permissions. Processes are running programs: `ps` can list them, and a process should be stopped deliberately after identifying it. Tab completion, quoted filenames, and careful inspection turn the terminal from a source of anxiety into a repeatable tool.
