# 型エラー修正が必要です

以下の型エラーを修正してください：

```typescript
$ tsc
core/author.spec.ts(2,15): error TS2305: Module '"@prisma/client"' has no exported member 'User'.
core/author.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'User'.
core/author.ts(1,21): error TS2305: Module '"@prisma/client"' has no exported member 'Tag'.
lib/cognito/admin.ts(19,25): error TS2307: Cannot find module '@aws-sdk/credential-providers' or its corresponding type declarations.
prisma/initViews.ts(1,10): error TS2305: Module '"@prisma/client"' has no exported member 'PrismaClient'.
prisma/initViews.ts(3,22): error TS7016: Could not find a declaration file for module 'pg'. '/Users/itoufumiya/if/template_nextjs-reactnative/node_modules/pg/esm/index.mjs' implicitly has an 'any' type.
  Try `npm i --save-dev @types/pg` if it exists or add a new declaration (.d.ts) file containing `declare module 'pg';`
prisma/middleware/queryLogger.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
prisma/middleware/queryLogger.ts(1,23): error TS2305: Module '"@prisma/client"' has no exported member 'PrismaClient'.
prisma/middleware/stats.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'PrismaClient'.
prisma/prismaClient.ts(1,10): error TS2305: Module '"@prisma/client"' has no exported member 'PrismaClient'.
prisma/prismaClient.ts(3,22): error TS7016: Could not find a declaration file for module 'pg'. '/Users/itoufumiya/if/template_nextjs-reactnative/node_modules/pg/esm/index.mjs' implicitly has an 'any' type.
  Try `npm i --save-dev @types/pg` if it exists or add a new declaration (.d.ts) file containing `declare module 'pg';`
prisma/seed.ts(1,10): error TS2305: Module '"@prisma/client"' has no exported member 'PrismaClient'.
prisma/seed.ts(1,24): error TS2305: Module '"@prisma/client"' has no exported member 'Role'.
prisma/seed.ts(3,22): error TS7016: Could not find a declaration file for module 'pg'. '/Users/itoufumiya/if/template_nextjs-reactnative/node_modules/pg/esm/index.mjs' implicitly has an 'any' type.
  Try `npm i --save-dev @types/pg` if it exists or add a new declaration (.d.ts) file containing `declare module 'pg';`
schema/realtime.ts(2,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
schema/tag.ts(2,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
schema/user.ts(2,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
schema/user.ts(2,23): error TS2305: Module '"@prisma/client"' has no exported member 'Role'.
server/lib/transaction.ts(9,64): error TS2694: Namespace '"/Users/itoufumiya/if/template_nextjs-reactnative/prisma/prismaClient".prisma' has no exported member '$transaction'.
server/middleware/index.ts(2,10): error TS2305: Module '"@prisma/client"' has no exported member '$Enums'.
server/repository/location.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/repository/location.ts(77,24): error TS7006: Parameter 'r' implicitly has an 'any' type.
server/repository/post.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/repository/realtime.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/repository/tag.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/repository/tag.ts(164,29): error TS7006: Parameter 't' implicitly has an 'any' type.
server/repository/tag.ts(170,13): error TS7006: Parameter 'usage' implicitly has an 'any' type.
server/repository/tag.ts(171,32): error TS7006: Parameter 't' implicitly has an 'any' type.
server/repository/tag.ts(178,16): error TS7006: Parameter 'item' implicitly has an 'any' type.
server/repository/user.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/repository/user.ts(138,39): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/repository/user.ts(139,47): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/repository/user.ts(139,65): error TS7006: Parameter 't' implicitly has an 'any' type.
server/repository/user.ts(153,41): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/repository/user.ts(158,27): error TS7006: Parameter 'sum' implicitly has an 'any' type.
server/repository/user.ts(158,32): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/service/author.ts(54,45): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/service/author.ts(56,28): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/service/author.ts(56,46): error TS7006: Parameter 't' implicitly has an 'any' type.
server/service/author.ts(71,47): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/service/author.ts(76,33): error TS7006: Parameter 'sum' implicitly has an 'any' type.
server/service/author.ts(76,38): error TS7006: Parameter 'p' implicitly has an 'any' type.
server/service/author.ts(138,18): error TS7006: Parameter 'usage' implicitly has an 'any' type.
server/service/author.ts(139,15): error TS7006: Parameter 'usage' implicitly has an 'any' type.
server/service/post.ts(5,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/service/user.ts(1,15): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
server/service/user.ts(37,43): error TS18046: 'user' is of type 'unknown'.
src/app/(user)/location/LocationHistory.tsx(34,27): error TS7006: Parameter 'location' implicitly has an 'any' type.
src/app/(user)/location/LocationHistory.tsx(34,37): error TS7006: Parameter 'index' implicitly has an 'any' type.
src/app/(user)/location/LocationMap.tsx(83,12): error TS7006: Parameter 'loc' implicitly has an 'any' type.
src/app/(user)/location/LocationMap.tsx(155,25): error TS7006: Parameter 'location' implicitly has an 'any' type.
src/app/(user)/location/LocationMap.tsx(155,35): error TS7006: Parameter 'index' implicitly has an 'any' type.
src/app/(user)/location/page.tsx(139,29): error TS7006: Parameter 'user' implicitly has an 'any' type.
src/serverActions/auth.ts(8,10): error TS2305: Module '"@prisma/client"' has no exported member '$Enums'.
```

## 修正コマンド
1. エラーを確認: `bun run typecheck`
2. 修正後に再実行: `bun run typecheck`
