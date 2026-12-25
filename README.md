# ScratchWeb
Web requests in vanilla Scratch 3.0

# Setup

- Install the [Tampermonkey](https://tampermonkey.net) extension
- Load the `ScratchWeb-1.user.js` user script in Tampermonkey [or on GreasyFork](https://greasyfork.org/en/scripts/612641-scratchweb).
- Run `server.py` (with sudo on Mac/Linux)

# How it works

<img width="1920" height="1032" alt="translate" src="https://github.com/user-attachments/assets/781a1d32-397f-4132-9781-8868d796ce4c" />

When the translate feature is used in Scratch, It sends an HTTP `GET` request to `translate-service.scratch.mit.edu`.
<img width="1920" height="299" alt="inspect" src="https://github.com/user-attachments/assets/bb1b271d-b414-4247-9393-7b63ea776f58" />

Route the `translate-service.scratch.mit.edu` to localhost in a Tampermonkey user script.
<img width="775" height="510" alt="2026-12-24 10-06-05" src="https://github.com/user-attachments/assets/d5502460-69a8-4777-b1ed-2a68cd1f8b22" />

Create a custom script to interpret the text and language to make a web request.
<img width="1560" height="943" alt="script" src="https://github.com/user-attachments/assets/1d3f40d1-49b0-486e-9348-dfac99d154ea" />

# General notes

## Directory listing format

```
l|example.txt|16|2147483647|0 folder|0|2147483647|1
      ^^      ^^     ^^               ^^          ^
   Filename Size Date modded       Next item  Directory?
                 (Unix time)                 0=no, 1=yes
```

## Image encoding

- If image size > 480x360:
   - Scale down to 480x360, maintain aspect ratio.
- Dither image to 6-bit RGB from palette.png.
- For each row:
   - For each column in a row:
      - Convert the pixel value to a Base64 character.
   - Output the `=` row delimeter.

## ScratchWeb File Protocol (SWFP)

This protocol allows for Outsource extensions to work with ScratchWeb software not specifically designed with them in mind.

- Translate text in one of these format/language pairs:

|Language|Request Format|Method|Resp. Body Value|
|-|-|-|-|
|Amharic|`function-name://example.com`|Connect to Server|
|Arabic|`function-name:username:password`|Authenticate|
|Azerbaijani|`function-name:dirname`|Create Directory|
|Basque|`function-name:dir/path`|Change Directory|
|Bulgarian|`function-name:`|Get Directory|current directory
|Catalan|`function-name:`|List Directory|dir. listing, see above|
|Chinese Simplified|`function-name:filename`|Get File|file content (hex)|
|Chinese Traditional|`function-name:filename\|hexdata`|Edit/Create File|
|Croatian|`function-name:oldname\|newname`|Rename Item|
|Czech|`function-name:filename`|Delete File|
|Danish|`function-name:dirname`|Delete Folder|

- The response will be in this format:

```
statuscode|body
    ^^      ^^
Status code  Response body (empty if not used)
```

# Usage (HTTP)

- Import the `translate` extension to the project.
- Translate text in the following format:

```
https://example.com|filetype|body
        ^^             ^^     ^^
        URL         Filetype Body
                    d = Data If applicable;
              t = plain Text Don't include
                             if not used
```

- To one of these languages:

|Language|Method|Uses Body?|
|---|---|---|
|Amharic|GET|No|
|Arabic|POST|Yes|
|Azerbaijani|PUT|Yes|
|Basque|DELETE|No|
|Bulgarian|PATCH|Yes|
|Catalan|OPTIONS|No|

- The response will be in this format:

```
status|filetype|body
  ^^      ^^     ^^
Status Filetype  Body
 code  h = Html (text/html)
       c = Css (text/css)
       t = plainText (text/plain)
       i = Image (base64 encoded) (image/*)
       d = Data (lowercase hex encoded) (*/*)
       n = Network header (application/http)
       j = Json (application/json)
       x = Xml (*/xml)
```

# Usage (WebSocket)

- Translate text in the following format:

```
wss://example.com|data
       ^^          ^^
       URL    Data to send
```

- The response will be in this format:

```
response
   ^^
Server response
```

# Usage (`data:` URI)

- Please note that only base64 encoded data is supported.
- Translate text in the following format:

```
data:text/plain;base64,SGVsbG8sIFdvcmxkIQ==
                   ^^
               data: URI
```

- The response will be in this format:

```
filetype|data
   ^^     ^^
Filetype; Data
Mapping
same as
  HTTP
```
# ScratchWeb Outsource

ScratchWeb Outsource allows you to 'outsource' tasks to the ScratchWeb server, or implement other internet protocols.

## Setup

The package `outsrc` must contain:

- One or more modules containing functions that expect 2 string arguments and return a string.
- A `__main__` file with:
   - A dictionary named `funcs` mapping function names to function objects.
      - A function name *can* be different from the function object's name.
   - Imports to all other modules in the package.

## Usage

- Translate text in the following format:

```
function-name:argument
     ^^          ^^
Function name Argument
```

- To a language determined by the function.
- The response will be in this format:

```
data
 ^^
Returned data
```

# Usage (`file:` URI)

- Only the `file` subfolder of ScratchWeb is accessible.
- Translate text in the following format:

```
file:///example.txt
         ^^
      file: URI
```

- The response will be in this format:

```
filetype|data
   ^^     ^^
Filetype Data
l = directory Listing (see above)
d = Data (lowercase hex encoded)
```

# Usage (FTP)

- FTP is implemented via SWFP.

# ScratchWeb Special URIs

- Translate text in the following format:

```
swconfig:category|value
            ^^      ^
Sp. URI category  Value
                  Don't include if not used
```

## Supported URI Categories:Names

### `test`

Does not require a value.

Always returns: `ScratchWeb test file`

### `outsource` (Amharic)

Returns a comma-separated list of every Outsource function currently installed.

> [!NOTE]
> For security purposes, names that remove or add Outsource functions will **never** be implemented.