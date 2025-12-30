# Software Requirements Specification (SRS)

## Dự án: Migration Hệ thống CSDL từ MySQL sang SQL Server 2022

---

> **Mức độ tài liệu**: Enterprise / Developer-Ready / Audit-Ready
> **Mục tiêu**: Sau khi đọc tài liệu này, Developer/DBA có thể **triển khai migration mà không cần hỏi thêm nghiệp vụ**, QA có thể viết test case, và Ops có thể vận hành hệ thống an toàn.

---

## 1. Giới thiệu

### 1.1 Mục đích tài liệu

Tài liệu SRS này mô tả **toàn bộ yêu cầu chức năng, phi chức năng, kiến trúc, thiết kế dữ liệu, quy trình migration, chiến lược kiểm thử, cut-over và rollback** cho dự án di chuyển hệ thống cơ sở dữ liệu từ **MySQL** sang **SQL Server 2022**.

Tài liệu được sử dụng cho:

* Triển khai kỹ thuật (Developer / DBA)
* Kiểm thử & nghiệm thu (QA)
* Đánh giá rủi ro & audit
* Tài liệu vận hành dài hạn

### 1.2 Phạm vi dự án

**Bao gồm**:

* Migration toàn bộ schema, dữ liệu, logic DB
* Thiết kế schema chuẩn SQL Server
* Kiểm thử song song (Parallel Testing)
* Cut-over với downtime ≤ 2 giờ
* Rollback trong trường hợp sự cố

**Không bao gồm**:

* Thay đổi UI/UX
* Thay đổi nghiệp vụ phía ứng dụng
* Thay đổi framework (NextJS giữ nguyên)

---

## 2. Tổng quan nghiệp vụ & bài toán kỹ thuật

### 2.1 Bài toán nghiệp vụ

Hệ thống hiện tại sử dụng MySQL đã gặp các hạn chế:

* Khó mở rộng khi dữ liệu tăng nhanh
* Hạn chế tính năng bảo mật nâng cao
* Khả năng tích hợp BI/Reporting chưa tối ưu

Mục tiêu migration:

* Tăng **Scalability**
* Nâng cao **Security & Compliance**
* Chuẩn bị cho **Data Analytics / BI**

### 2.2 Bài toán kỹ thuật

* MySQL và SQL Server có khác biệt lớn về:

  * Data Type
  * Transaction Model
  * Stored Procedure Syntax
* Dữ liệu lớn, downtime hạn chế
* Logic nghiệp vụ nằm nhiều trong DB

---

## 3. Stakeholders & Use Personas

| Persona       | Trách nhiệm   | Quan tâm chính       |
| ------------- | ------------- | -------------------- |
| Product Owner | Quyết định    | Downtime, rủi ro     |
| DBA           | Triển khai DB | Performance, Backup  |
| Backend Dev   | Ứng dụng      | SQL compatibility    |
| QA            | Kiểm thử      | Data correctness     |
| Ops           | Vận hành      | Monitoring, Recovery |

---

## 4. Kiến trúc hệ thống

### 4.1 Kiến trúc hiện tại (As-Is)

```mermaid
flowchart LR
    User --> Browser
    Browser --> NextJS
    NextJS --> MySQL[(MySQL Primary DB)]
```

Đặc điểm:

* DB đơn
* Logic nghiệp vụ phụ thuộc Stored Procedure

### 4.2 Kiến trúc mục tiêu (To-Be)

```mermaid
flowchart LR
    User --> Browser
    Browser --> NextJS
    NextJS --> SQLServer[(SQL Server 2022)]
    SQLServer --> BI[BI / Reporting]
    SQLServer --> Backup[Backup & DR]
```

---

## 5. Yêu cầu chức năng chi tiết (Functional Requirements)

### 5.1 Migration Schema

**FR-SCHEMA-01**: Chuyển đổi toàn bộ schema MySQL sang SQL Server

Bao gồm:

* Table
* View
* Index
* Constraint (PK, FK, Unique)

```mermaid
flowchart TD
    A[MySQL Schema Dump] --> B[SSMA Analyze]
    B --> C[Auto Converted Objects]
    B --> D[Manual Fix Required]
    C --> E[SQL Server Schema]
    D --> E
```

---

### 5.2 Migration Dữ liệu

**FR-DATA-01**: Di chuyển toàn bộ dữ liệu

Chi tiết triển khai:

* Migration theo batch (configurable batch size)
* Có checkpoint để resume
* Log chi tiết từng batch

```mermaid
sequenceDiagram
    participant MySQL
    participant Script
    participant SQL

    loop Each Batch
        MySQL->>Script: SELECT batch
        Script->>SQL: INSERT
        SQL-->>Script: Commit
    end
```

---

### 5.3 Migration Logic nghiệp vụ

**FR-LOGIC-01**: Chuyển đổi Stored Procedure, Trigger

Phân loại:

* Logic đơn giản → SSMA
* Logic phức tạp → Manual Rewrite

Ví dụ mapping:

* `LIMIT` → `TOP`
* `AUTO_INCREMENT` → `IDENTITY`
* `IFNULL` → `ISNULL`

---

### 5.4 Validation & Verification

**FR-VALID-01**: Xác thực dữ liệu

Các bước kiểm tra:

1. Row count
2. Checksum
3. Business query

```mermaid
flowchart TD
    A[Data Migrated] --> B[Row Count]
    B --> C[Checksum]
    C --> D[Business Logic Test]
```

---

### 5.5 Parallel Testing

**FR-PARALLEL-01**: Chạy song song MySQL và SQL Server trong 2 tuần

```mermaid
flowchart LR
    App -->|Read| MySQL
    App -->|Read| SQLServer
    Compare --> Result
```

---

### 5.6 Cut-over & Rollback

```mermaid
flowchart TD
    A[Freeze Write MySQL]
    A --> B[Final Delta Sync]
    B --> C[Switch Connection]
    C --> D[Monitoring]
    D -->|Issue| E[Rollback]
```

---

## 6. Yêu cầu phi chức năng (Non-Functional Requirements)

### 6.1 Hiệu năng

* Query latency ≤ hệ thống cũ
* Index cho 100% query critical

### 6.2 Tính sẵn sàng

* Downtime ≤ 2 giờ
* Rollback < 30 phút

### 6.3 Bảo mật

* RBAC
* TDE
* Audit log

### 6.4 Khả năng mở rộng

* Partitioning
* Index tuning

---

## 7. Thiết kế dữ liệu chi tiết

### 7.1 Data Type Mapping

| MySQL    | SQL Server    |
| -------- | ------------- |
| VARCHAR  | NVARCHAR      |
| TEXT     | NVARCHAR(MAX) |
| DATETIME | DATETIME2     |
| TINYINT  | SMALLINT      |

---

### 7.2 Indexing Strategy

```mermaid
graph TD
    PK --> ClusteredIndex
    Query --> NonClusteredIndex
```

---

## 8. Thiết kế module & component

```mermaid
flowchart LR
    Schema --> Data --> Logic --> Validation --> Cutover
    Validation -->|Fail| Rollback
```

---

## 9. Bảo mật & An toàn thông tin

* Role-Based Access Control
* Encryption at Rest
* Backup & Restore Plan

---

## 10. Monitoring & Vận hành

* SSMS
* Query Store
* Alerting

---

## 11. Rủi ro & Giảm thiểu

| Rủi ro      | Giảm thiểu        |
| ----------- | ----------------- |
| Downtime    | Batch + rehearsal |
| Logic lỗi   | Parallel testing  |
| Performance | Index tuning      |

---

## 12. Tech Stack

* NextJS
* SQL Server 2022
* SSMA

---

**END OF SRS**
