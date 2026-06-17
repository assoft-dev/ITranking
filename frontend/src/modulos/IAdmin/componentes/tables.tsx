import React from "react";

import { Table, theme, Pagination, Spin } from "antd";
import type { TableColumnsType, TableProps } from "antd";

import Styles from "./tables.module.css";

interface TablesProps<T> {
  columns: TableColumnsType<T>;
  data: T[];
  title?: string;
  onChange?: TableProps<T>["onChange"];
  rowKey?: string | ((record: T, index?: number) => React.Key);
  pagination?: TableProps<T>["pagination"];
  onRowClick?: (record: T) => void;
  loading?: TableProps<T>["loading"];
  expandable?: TableProps<T>["expandable"];
  rowSelection?: TableProps<T>["rowSelection"];
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}

function renderColumnValue<T>(record: T, index: number, column: any) {
  const value = column.dataIndex ? (record as any)[column.dataIndex] : undefined;
  if (column.render) {
    return column.render(value, record, index);
  }
  return value !== undefined && value !== null ? String(value) : "—";
}

export function Tables<T extends object>({
  columns,
  data,
  onChange,
  pagination = {},
  rowKey = "key",
  onRowClick,
  loading,
  expandable,
  rowSelection,
}: TablesProps<T>) {
  const { token } = theme.useToken();
  const isMobile = useMediaQuery("(max-width: 768px)");

  // Gerenciamento de paginação local para mobile
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = (pagination && typeof pagination === "object" && pagination.pageSize) || 10;

  // Gerenciamento de expansão local para mobile
  const [expandedMobileKeys, setExpandedMobileKeys] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    if (pagination && typeof pagination === "object" && pagination.current) {
      setCurrentPage(pagination.current);
    }
  }, [pagination]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [data]);

  const handlePageChange = (page: number, size: number) => {
    setCurrentPage(page);
    if (pagination && typeof pagination === "object" && pagination.onChange) {
      pagination.onChange(page, size);
    }
  };

  const toggleMobileExpand = (key: React.Key) => {
    const keyStr = String(key);
    setExpandedMobileKeys((prev) => ({
      ...prev,
      [keyStr]: !prev[keyStr],
    }));
  };

  // Separação de colunas para exibição em cards
  const actionsColumn = columns.find(
    (col: any) =>
      col.key === "actions" ||
      col.title === "Acções" ||
      (typeof col.title === "string" && col.title.toLowerCase().includes("ac"))
  );

  const nonActionColumns = columns.filter((col) => col !== actionsColumn);
  const titleColumn = nonActionColumns[0];
  const detailColumns = nonActionColumns.slice(1);

  const isServerSide =
    pagination &&
    typeof pagination === "object" &&
    pagination.total !== undefined &&
    pagination.total !== data.length;

  const paginatedData = React.useMemo(() => {
    if (!pagination || isServerSide) return data;
    const startIndex = (currentPage - 1) * pageSize;
    return data.slice(startIndex, startIndex + pageSize);
  }, [data, currentPage, pageSize, pagination, isServerSide]);

  if (isMobile) {
    const isSpinning = typeof loading === "boolean" ? loading : !!(loading && typeof loading === "object" && loading.spinning);

    return (
      <Spin spinning={isSpinning}>
        <div className={Styles.mobileCardsContainer}>
          {paginatedData.map((item, index) => {
            const keyVal =
              typeof rowKey === "function"
                ? rowKey(item, index)
                : (item as any)[rowKey as string] ?? `row-${index}`;
            const isExpanded = !!expandedMobileKeys[String(keyVal)];

            return (
              <div
                key={keyVal}
                className={Styles.card}
                style={{
                  background: token.colorBgContainer,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  cursor: onRowClick ? "pointer" : "default",
                }}
                onClick={() => onRowClick?.(item)}
              >
                {/* Header */}
                <div className={Styles.cardHeader}>
                  <div className={Styles.cardTitle} style={{ color: token.colorText }}>
                    {titleColumn ? renderColumnValue(item, index, titleColumn) : `Item #${index + 1}`}
                  </div>
                  {actionsColumn && (
                    <div
                      className={Styles.cardActions}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {renderColumnValue(item, index, actionsColumn)}
                    </div>
                  )}
                </div>

                {/* Divider */}
                <div
                  className={Styles.cardDivider}
                  style={{ borderBottom: `1px solid ${token.colorBorderSecondary}` }}
                />

                {/* Body */}
                <div className={Styles.cardBody}>
                  {detailColumns.map((col, colIndex) => {
                    const val = renderColumnValue(item, index, col);
                    const titleText = typeof col.title === "string" ? col.title : (col.key || (col as any).dataIndex);
                    const colKey =
                      col.key ??
                      (col as any).dataIndex ??
                      (typeof col.title === "string" ? col.title : `col-${colIndex}`);
                    return (
                      <div key={String(colKey)} className={Styles.cardDetailRow}>
                        <span className={Styles.detailLabel} style={{ color: token.colorTextDescription }}>
                          {titleText}:
                        </span>
                        <span className={Styles.detailValue} style={{ color: token.colorText }}>
                          {val}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Expandable Mobile Section */}
                {expandable && expandable.expandedRowRender && (
                  <>
                    <div
                      className={Styles.cardDivider}
                      style={{ borderBottom: `1px solid ${token.colorBorderSecondary}` }}
                    />
                    <div className={Styles.mobileExpandFooter} onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className={Styles.expandButtonMobile}
                        style={{
                          background: "none",
                          border: "none",
                          color: token.colorPrimary,
                          cursor: "pointer",
                          fontWeight: 600,
                          fontSize: "0.85rem",
                          padding: "8px 0 4px 0",
                          width: "100%",
                          textAlign: "left",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}
                        onClick={() => toggleMobileExpand(keyVal)}
                      >
                        <span>{isExpanded ? "Ocultar detalhes" : "Ver detalhes de cálculo"}</span>
                        <span style={{ transition: "transform 0.2s", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                      </button>
                      
                      {isExpanded && (
                        <div
                          className={Styles.expandedContentMobile}
                          style={{
                            background: token.colorFillAlter,
                            borderRadius: 8,
                            padding: "12px 16px",
                            marginTop: 10,
                            border: `1px dashed ${token.colorBorder}`
                          }}
                        >
                          {expandable.expandedRowRender(item, index, 0, true)}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {paginatedData.length === 0 && (
            <div style={{ textAlign: "center", padding: "32px 0", color: token.colorTextDescription }}>
              Nenhum dado encontrado
            </div>
          )}

          {pagination !== false && data.length > 0 && (
            <div className={Styles.paginationContainer}>
              <Pagination
                size="small"
                current={currentPage}
                pageSize={pageSize}
                total={isServerSide && pagination && typeof pagination === "object" ? pagination.total : data.length}
                onChange={handlePageChange}
                showSizeChanger={false}
                showTotal={undefined}
              />
            </div>
          )}
        </div>
      </Spin>
    );
  }

  return (
    <div className={Styles.table}>
      <Table<T>
        className={Styles.adminTable}
        style={{ borderRadius: "none", width: "100%" }}
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={pagination}
        rowKey={rowKey}
        scroll={{ x: "max-content" }}
        onChange={onChange}
        expandable={expandable}
        rowSelection={rowSelection}
        onRow={(record) => ({
          onClick: () => onRowClick?.(record),
          style: {
            cursor: onRowClick ? "pointer" : "default",
          },
        })}
      />
    </div>
  );
}
