#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// preToolUse entry point. Prints one decision object; errors fail open with {}.

import { readHookEvent, respond } from './hook-io.mjs';
import { evaluatePreToolUse } from './policy.mjs';

readHookEvent()
  .then((event) => respond(evaluatePreToolUse(event)))
  .catch(() => respond({}));
