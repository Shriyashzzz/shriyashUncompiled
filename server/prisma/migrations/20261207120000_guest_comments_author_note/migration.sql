-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "authorNote" TEXT;

-- AlterTable
ALTER TABLE "Comment" ADD COLUMN     "guestEmail" TEXT,
ADD COLUMN     "guestName" TEXT,
ADD COLUMN     "guestWebsite" TEXT,
ALTER COLUMN "authorId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "PostLove" ADD COLUMN     "guestKey" TEXT,
ALTER COLUMN "authorId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "PostLove_postId_guestKey_key" ON "PostLove"("postId", "guestKey");

