# Project Introduction

Using embeddings and vector database to search for vocabulary related to each other using Hono Stack ft. Supabase

# How this project was made
## My emmbedding search solution for this project come from the video below:
[Using OpenAI embeddings on Supabase database - SupabaseTips](https://www.youtube.com/watch?v=pG95GO0Kcxs)

## How to use OpenAI Embedding Model:
Read the docs: https://developers.openai.com/api/reference/resources/embeddings with [ChatGPT's support](https://chatgpt.com/c/6a894ddd-c140-83ec-a3f9-4c053c597ef2 "Load OpenAI Embeddings docs")

##  Supabase info: 
[link to the vector database table](https://supabase.com/dashboard/project/rddsmfafvpgdasobsblo/editor/17813 "Click here!") by the44secrets@gmail.com

RSL disabled so I can access the table without any auth setup

## Hono:
I setup Hono for APIs using [this guide](https://supabase.com/docs/guides/getting-started/quickstarts/hono "Use Supabase with Hono")

You can read [this docs](https://hono.dev/docs/) to get a gist of how simple Hono's setup and usage are

- Storing OpenAI embeddings in Postgres with pgvector [>](https://supabase.com/blog/openai-embeddings-postgres-vector?utm_source=youtube&utm_medium=social&utm_term=tips&utm_content=pG95GO0Kcxs "Guideline")

## Insomina app ft. Singleton to understand how embedding search work
I use this app to get access to this project's api
1.Access the embedding model (POST method) using https://api.openai.com/v1/embeddings
2.Create a new secret key for embeddings at https://platform.openai.com/api-keys
3.in this project, I create an organization named "speakfcskool" => prject api key's name: "embeddings"
        
3.1.Auth  tab => Bearer Token => Token
    where *Token* is the api key 
3.2.Body tab => JSON:
```
    {
        "model": "text-embedding-ada-002",
        "input": <string>
    }
```
4.Click "Send" or add credits at https://platform.openai.com/settings/organization/billing/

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
