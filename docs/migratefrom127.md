# migrating from 1.2.7 to 1.3.X and newer

[back](../README.md)

## basics

1.3.0 introduced sessions. Everything that was done before is now considered to be done on the "main" session

registerCommand() and removeCommand() are now not the proper way to register commands. Use commandCollection, commandApi and configuration instead

You now have to create a terminal using for example quickSetup as noted in readme.md

You can enable compatibility layers for some stuff, but a lot will not be supported.

You can also just never use session and treat like there's nothing more, just leave undefined everywhere or don't put a session argument altogether. Older stuff usually will work in that way

NOTE that if you want to build commands compatible with version prior to 1.3.0, you can't use sessions

## registering commands