import { useCallback, useEffect, useRef, useState } from 'react';
import { enqueueSnackbar } from 'notistack';
import axios from 'src/utils/axios';

// ----------------------------------------------------------------------

// Server-side pagination + sorting for react-data-table-component lists.
// The backend returns only the requested page ({ data, total }); `filters`
// (search, date range, ...) are sent with every request and reset to page 1 when they change.
// Sortable columns need a `sortField` matching a sort key the backend understands.
//
// Usage: const { tableProps, refresh, fetchAll } = useServerTable(endpoint, filters);
//        <DataTable columns={columns} {...tableProps} />

export function useServerTable(endpoint, filters = {}, { errorMessage = 'Failed to fetch data!' } = {}) {
  const [rows, setRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ field: null, order: 'asc' });
  const [resetPageToggle, setResetPageToggle] = useState(false);
  const latestRequest = useRef(0);
  const isFirstRender = useRef(true);

  // Serialised so callers can pass a new object each render without refetch loops
  const filtersKey = JSON.stringify(filters);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setPage(1);
    setResetPageToggle((prev) => !prev);
  }, [filtersKey]);

  const refresh = useCallback(async () => {
    latestRequest.current += 1;
    const requestId = latestRequest.current;
    setLoading(true);
    try {
      const response = await axios.post(endpoint, {
        ...JSON.parse(filtersKey),
        page,
        limit: perPage,
        sortField: sort.field,
        sortOrder: sort.order,
      });
      // Ignore responses that arrive after a newer request was sent
      if (requestId !== latestRequest.current) return;
      const skip = (page - 1) * perPage;
      setRows(response.data.data.map((row, i) => ({ ...row, index: skip + i + 1 })));
      setTotalRows(response.data.total);
    } catch (err) {
      if (requestId === latestRequest.current) {
        enqueueSnackbar(errorMessage, { variant: 'error' });
      }
    } finally {
      if (requestId === latestRequest.current) {
        setLoading(false);
      }
    }
  }, [endpoint, filtersKey, page, perPage, sort, errorMessage]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Every row matching the current filters and sort (e.g. for Excel export)
  const fetchAll = useCallback(async () => {
    const response = await axios.post(endpoint, {
      ...JSON.parse(filtersKey),
      all: true,
      sortField: sort.field,
      sortOrder: sort.order,
    });
    return response.data.data.map((row, i) => ({ ...row, index: i + 1 }));
  }, [endpoint, filtersKey, sort]);

  const tableProps = {
    data: rows,
    progressPending: loading,
    pagination: true,
    paginationServer: true,
    paginationTotalRows: totalRows,
    paginationResetDefaultPage: resetPageToggle,
    onChangePage: (newPage) => setPage(newPage),
    onChangeRowsPerPage: (newPerPage, newPage) => {
      setPerPage(newPerPage);
      setPage(newPage);
    },
    sortServer: true,
    onSort: (column, direction) => {
      // The table jumps back to page 1 on sort, keep the request in step
      setSort({ field: column.sortField || null, order: direction });
      setPage(1);
    },
  };

  return { rows, totalRows, loading, refresh, fetchAll, tableProps };
}
