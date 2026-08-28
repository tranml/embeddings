# Project Introduction

Using embeddings and vector database to search for vocabulary related to each other using Hono Stack ft. Supabase

# How this project was made
## My emmbedding search solution for this project come from the video below:
[Using OpenAI embeddings on Supabase database - SupabaseTips](https://www.youtube.com/watch?v=pG95GO0Kcxs)

## How to use OpenAI Embedding Model:
Read the docs: https://developers.openai.com/api/reference/resources/embeddings with [ChatGPT's support](https://chatgpt.com/c/6a894ddd-c140-83ec-a3f9-4c053c597ef2 "Load OpenAI Embeddings docs")


## Hono:
I setup Hono for APIs using [this guide](https://supabase.com/docs/guides/getting-started/quickstarts/hono "Use Supabase with Hono")

You can read [this docs](https://hono.dev/docs/) to get a gist of how simple Hono's setup and usage are

- Storing OpenAI embeddings in Postgres with pgvector [>](https://supabase.com/blog/openai-embeddings-postgres-vector?utm_source=youtube&utm_medium=social&utm_term=tips&utm_content=pG95GO0Kcxs "Guideline")

## Use Insomina app to get an embedding from OpenAI API:
1.Access the embedding model (POST method) using https://api.openai.com/v1/embeddings
2.Create a new secret key for embeddings at https://platform.openai.com/api-keys
3.in this project, I create an organization named "speakfcskool" => prject api key's name: "embeddings"
4.Open Insomnia app: 
Method: POST
Url: https://api.openai.com/v1/embeddings
4.1.Auth  tab => Bearer Token => Token
    where *Token* is the new secret (api) key generated in step 2
4.2.Body tab => JSON:
```
    {
        "model": "text-embedding-ada-002",
        "input": <string>
    }
```
4.Click "Send", otherwise add credits at https://platform.openai.com/settings/organization/billing/ then "Send".

## Store vector data to vector database with SingleStore Storage
1.I follow [this video](https://www.youtube.com/watch?v=N4nX_rTwKx4 "
How to integrate OpenAI GPT3 with a Databases - Crash Course") to understand how to create an embedding using OpenAI model, how to store the embeddings to vector database and how to find input's similarity 
2.I use https://www.singlestore.com/ to store the vector database
3.Here are sql command to store, find similarities
```sql
-- create vector table
CREATE TABLE IF NOT EXISTS tablename (
    text TEXT,
    vector BLOB
)

-- insert new row to the vector table
INSERT INTO tablename (text, vector) VALUES ( <string>, JSON_ARRAY_PACK(<string>) )

-- find similarity
select text, dot_product(vector, JSON_ARRAY_PACK("[]")) as score
from tablename
order by score desc
limit 5;
```

# Wishlist
1. [add an inx query to speed up the `documents` table's search](https://supabase.com/blog/openai-embeddings-postgres-vector?utm_source=youtube&utm_medium=social&utm_term=tips&utm_content=pG95GO0Kcxs#indexing)

# How to use this app x Insomnia app
```
npm run dev
```

## Add multiple `phrase + embedding` pairs to Supabase
Open Insomnia app (or Postman app, etc.)

1/ Method: `POST`

2/ Url: `http://localhost:5173/new`

3.1/ How to get the Body content above
> copy object items in `./libs/1000.json` => https://obj2arr.vercel.app/ => the body content => temp.json* => copy the body content to the Body tab > JSON of Insomnia app

* the `./libs/temp.json`: is used after you get the body content from obj2arr app. Use it to edit the content before copy it to the Body tab > JSON of Insomnia app

3.2/ Body tab (example):
```
{
  "phrases": ["blood","blue","board","body","book","born","borrow","both","box","boy"]
}
```
4/ Send

5/ Go check the result in `documents` table of Supabase database:
[link to the vector database table `documents`](https://supabase.com/dashboard/project/rddsmfafvpgdasobsblo/editor/17813 "Click here!") by the44secrets@gmail.com
> Row-Level Security on this table is disabled so I can access the table without any auth setup

## Perform Semantic Search:
1/ Open Insomnia app

2/ METHOD: GET

3/ URL: `http://localhost:5173/search?`

4/ Params tab [3]: `query`, `threshold`, `count`

5/ Send / Ctrl+Enter

# How to use the result for English Learning
Build: https://chatgpt.com/c/6a913c8f-6ca8-83ec-8f8b-f1674b113342
Test: https://claude.ai/chat/5f9b1f12-63fb-454b-a2b1-dd9508d90d4b

```json
{
  "target": <string>,
  "selected_vocab": {"id": <number>, "phrase": <string>}[]
}
```