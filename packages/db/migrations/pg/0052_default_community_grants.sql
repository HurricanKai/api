CREATE TABLE "default_community_grants" (
	"community" text NOT NULL,
	"did" text NOT NULL,
	"granted_at" text NOT NULL,
	CONSTRAINT "default_community_grants_community_did_pk" PRIMARY KEY("community","did")
);
