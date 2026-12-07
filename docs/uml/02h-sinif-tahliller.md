# 2h. Sınıf diyagramı: Tahlillerim

Diyagram, 5. parçada eklenen Tahlillerim'in sınıflarını gösteriyor (ADR-041, ADR-042, ADR-043). Modelde yalnızca dosya ve kullanıcının yazdığı bilgi var; değer, birim veya "normal aralık" alanı yok (ADR-028). `LabResultService` durum tutmuyor; mevcut listeyi alıp yeni listeyi dönüyor ve yalnızca `LabResultRepository` arayüzünü biliyor. Bu arayüzün dört uygulaması var:

- `LocalLabResultRepository` telefona yazıyor; rızasız kullanıcının tek kopyası bu.
- `OfflineFirstLabResultRepository` (Decorator) önce telefona yazıyor, rıza varsa değişikliği kuyruğa (`Outbox`) ekliyor.
- `RemoteLabResultRepository` sunucuya yazıyor. Sıra hep "önce dosya, sonra satır": dosyaları `LabFileSync` yüklüyor, satır yazılınca satırda olmayan dosyaları siliyor.
- `FamilyLabResultRepository` (Decorator) aile tarafında sunucu deposunu sarıyor ve yüklemeden sonra aile telefonundaki kopyayı siliyor (ADR-043).

`LabSync`, `SyncService`'in kuyruktaki tahlil girişlerini gönderiyor, aileden gelen değişiklikleri telefona uyguluyor ve günde bir kez yetim dosyaları süpürüyor. Telefon ve sunucu bağımlılıkları adaptörlerde: `LabFileDevice` (expo-file-system, küçültme), `SupabaseLabRows`, `SupabaseLabStorage`, `ExpoCacheFolder`.

Çıktı: [`cikti/02h-sinif-tahliller.svg`](cikti/02h-sinif-tahliller.svg), [`cikti/02h-sinif-tahliller.png`](cikti/02h-sinif-tahliller.png)

```mermaid
classDiagram
  direction TB
  class LabResult {
    <<type>>
    +id string
    +title string
    +kinds LabKind[]
    +takenOn string
    +place string
    +note string
    +files LabFile[]
    +createdBy string | null
    +updatedAt string
  }
  class LabFile {
    <<type>>
    +id string
    +kind image | pdf
    +fileName string
    +thumbFile string
    +path string
    +thumbPath string
    +sizeBytes number
  }
  class LabResultService {
    +add(labs, draft, sources)
    +update(labs, id, draft)
    +addFiles(labs, id, sources)
    +removeFile(labs, id, fileId)
    +moveFile(labs, id, fileId, offset)
    +remove(labs, id)
  }
  class LabResultRepository {
    <<interface>>
    +load() Loaded~LabResult~
    +save(lab) LabResult | void
    +remove(id)
  }
  class LocalLabResultRepository
  class OfflineFirstLabResultRepository
  class RemoteLabResultRepository
  class FamilyLabResultRepository
  class LabFileStore {
    <<interface>>
    +saveImage(uri, labId, fileId)
    +savePdf(uri, labId, fileId)
    +removeFiles(labId, names)
    +removeLab(labId)
  }
  class LabFileDevice
  class LabFileSync {
    +ensureUploaded(lab, ownerId) LabResult
    +removeStale(lab, ownerId)
    +removeLab(labId, ownerId)
    +removeAll(ownerId)
    +sweep(ownerId, activeIds) number
  }
  class LabSync {
    +send(ownerId, entry)
    +pull(ownerId)
    +enqueueAll()
    +sweepIfDue(ownerId)
    +pendingIds() Set
  }
  class SyncService
  class Outbox
  class LabRowsApi {
    <<interface>>
  }
  class LabStorageApi {
    <<interface>>
  }
  class SupabaseLabRows
  class SupabaseLabStorage
  class LabFileCache {
    +removeExpired() number
    +clear()
  }
  class CacheFolder {
    <<interface>>
  }
  class ExpoCacheFolder
  class LabFileLocator {
    +uriOf(lab, file, which) string | null
  }

  LabResult *-- "1..10" LabFile
  LabResultService --> LabResultRepository
  LabResultService --> LabFileStore
  LocalLabResultRepository ..|> LabResultRepository
  OfflineFirstLabResultRepository ..|> LabResultRepository
  RemoteLabResultRepository ..|> LabResultRepository
  FamilyLabResultRepository ..|> LabResultRepository
  OfflineFirstLabResultRepository --> LocalLabResultRepository
  OfflineFirstLabResultRepository --> Outbox
  FamilyLabResultRepository --> RemoteLabResultRepository
  FamilyLabResultRepository --> LabFileStore
  RemoteLabResultRepository --> LabRowsApi
  RemoteLabResultRepository --> LabFileSync
  LabFileSync --> LabStorageApi
  LabFileDevice ..|> LabFileStore
  SupabaseLabRows ..|> LabRowsApi
  SupabaseLabStorage ..|> LabStorageApi
  SyncService --> LabSync
  LabSync --> RemoteLabResultRepository
  LabSync --> Outbox
  LabSync --> LabFileSync
  LabFileCache --> CacheFolder
  ExpoCacheFolder ..|> CacheFolder
  LabFileLocator --> LabFileDevice : has, uriOf
```
