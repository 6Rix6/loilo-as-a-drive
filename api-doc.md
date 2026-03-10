# Loilo API Documentation

## api base url

```
https://n.loilo.tv/api
```

## document_groups

### /

ファイルのアップロード(の一部)  
`extension`は`.zip`や`.jpg`のような形式　　
bodyにファイルのbinaryを含める

```
POST https://n.loilo.tv/api/generic_files?extension=${extension}&auth_token=${auth_token}
```

#### response

```json
{
  "id": 127046108934
}
```

### private/contents

マイフォルダのルートフォルダの内容を取得する

```
GET /document_groups/private/contents?auth_token=${auth_token}
```

#### response

```json
{
  "id": 13804087,
  "name": null,
  "trash": false,
  "ancestor_trash": false,
  "parent_id": null,
  "root_id": 13804087,
  "root_group_type": 0,
  "documents": [
    {
      "id": 372496946,
      "name": "ファイル名",
      "extension": ".lnfragment",
      "author_id": 8259033,
      "timestamp": "2021-10-24T10:12:41Z",
      "asset_proxy": null
    },
    {
      "id": 415879271,
      "name": "集計結果",
      "extension": ".xlsx",
      "author_id": 8259033,
      "timestamp": "2021-11-24T03:04:22Z",
      "asset_proxy": "e725e724-ca38-448f-bd28-b3e67b8b6bcb"
    },
    {
      "id": 2735193994,
      "name": "画像",
      "extension": ".jpg",
      "author_id": 8259033,
      "timestamp": "2026-03-10T13:11:28Z",
      "asset_proxy": "6ab53728-77fd-4c65-a3e9-823a199f53cc"
    }
  ],
  "subfolders": [
    {
      "id": 274667823,
      "name": "folder",
      "root_id": 13804087,
      "updated_at": "2026-03-10T13:56:11Z"
    }
  ]
}
```

### {id}/contents

指定したフォルダの内容を取得する  
{id}はsubfoldersのid

```
GET /document_groups/{id}/contents?auth_token=${auth_token}
```

#### response

```json
{
  "id": 274667823,
  "name": "folder",
  "trash": false,
  "ancestor_trash": false,
  "parent_id": 13804087,
  "root_id": 13804087,
  "root_group_type": 0,
  "documents": [
    {
      "id": 2735207205,
      "name": "image-1",
      "extension": ".jpg",
      "author_id": 8259033,
      "timestamp": "2026-03-10T13:56:26Z",
      "asset_proxy": "80353815-901e-44ee-a206-3441a5f44069"
    }
  ],
  "subfolders": [
    {
      "id": 274667828,
      "name": "nest",
      "root_id": 13804087,
      "updated_at": "2026-03-10T13:56:57Z"
    }
  ]
}
```

## assets

### /

ファイルアップロード後のメタデータ作成用に使用

```
POST /assets
```

#### body

```json
{
  "generic_file_id": 127046108934,
  "page_count": 1,
  "metadata": "[{\"duration\":0}]",
  "thumbnails": "[]",
  "auth_token": "auth_token"
}
```

#### response

```json
{
  "result": "75857f0c-a2dc-45d1-a734-77cc5b9a5c8c"
}
```

## documents

### assets

ファイルとメタデータ作成後ドキュメント作成用に使用

```
POST /documents/assets
```

#### headers

| Key          | Value                                           |
| ------------ | ----------------------------------------------- |
| Content-Type | application/x-www-form-urlencoded;charset=UTF-8 |

#### body

```
group_id=private
asset=75857f0c-a2dc-45d1-a734-77cc5b9a5c8c
name=filename.zip
auth_token=auth_token
```

#### response

```json
{
  "id": 2735199980
}
```
