import { useCallback, useEffect, useState } from "react";

type Fetcher<T> = (pageNumber: number) => Promise<T[]>;

export const usePagination = <T>(fetcher: Fetcher<T>) => {
  const [data, setData] = useState<T[]>([]);
  const [isPullRefesh, setIsPullRefresh] = useState(false);
  const [isLoadMore, setIsLoadMore] = useState(false);
  const [isHasMore, setIsHasMore] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);

  const fetchData = useCallback(
    async (page: number, isPullRefresh: boolean = false) => {
      if (isPullRefresh) {
        setIsPullRefresh(true);
      } else {
        setIsLoadMore(true);
      }

      const response = await fetcher(page);

      if (response.length > 0) {
        setData((oldData) => (page === 1 ? response : [...oldData, ...response]));
      } else {
        setIsHasMore(false);
      }

      setIsPullRefresh(false);
      setIsLoadMore(false);
    },
    [fetcher],
  );

  const handlePullRefresh = () => {
    console.log("debug: pull refresh");
    setIsHasMore(true);
    setData([]);
    setPageNumber(1);
    fetchData(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadMore && isHasMore) {
      const nextPage = pageNumber + 1;
      setPageNumber(nextPage);
      console.log("debug: loadMore page: " + nextPage);
      fetchData(nextPage);
    }
  };

  useEffect(() => {
    console.log("debug: useeffect");
    fetchData(1);
  }, []);

  return {
    data,
    isLoadMore,
    isPullRefesh,
    isHasMore,
    handleLoadMore,
    handlePullRefresh,
  };
};
