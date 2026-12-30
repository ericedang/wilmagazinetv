import { useMemo } from 'react';
import { useFirestoreCollection } from './useFirestoreCollection';
import { withIssueArticles } from '../lib/articles-002';
import { Article } from '../types';

/** Articles de la base, complétés par ceux du N°002. */
export const useArticles = () => {
  const { data, loading, error } = useFirestoreCollection<Article>('articles');
  return { data: useMemo(() => withIssueArticles(data), [data]), loading, error };
};
