DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admin can delete all orders'
  ) THEN
    CREATE POLICY "Admin can delete all orders"
      ON orders FOR DELETE
      TO authenticated
      USING (true);
  END IF;
END $$;
