CREATE TABLE public.businesses (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  categories text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, id)
);
CREATE INDEX customers_user_created_idx ON public.customers (user_id, created_at DESC);

CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  number text NOT NULL,
  customer_id uuid NOT NULL,
  issue_date date NOT NULL,
  due_date date NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  tax_rate double precision NOT NULL DEFAULT 0,
  discount_rate double precision NOT NULL DEFAULT 0,
  quote_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, id),
  UNIQUE (user_id, number),
  FOREIGN KEY (user_id, customer_id) REFERENCES public.customers (user_id, id) ON DELETE CASCADE
);
CREATE INDEX invoices_user_created_idx ON public.invoices (user_id, created_at DESC);
CREATE INDEX invoices_user_customer_idx ON public.invoices (user_id, customer_id);

CREATE TABLE public.quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  number text NOT NULL,
  customer_id uuid NOT NULL,
  issue_date date NOT NULL,
  due_date date NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  tax_rate double precision NOT NULL DEFAULT 0,
  discount_rate double precision NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  invoice_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, id),
  UNIQUE (user_id, number),
  FOREIGN KEY (user_id, customer_id) REFERENCES public.customers (user_id, id) ON DELETE CASCADE
);
CREATE INDEX quotes_user_created_idx ON public.quotes (user_id, created_at DESC);
CREATE INDEX quotes_user_customer_idx ON public.quotes (user_id, customer_id);

CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  category text NOT NULL,
  amount double precision NOT NULL CHECK (amount > 0),
  date date NOT NULL,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX expenses_user_created_idx ON public.expenses (user_id, created_at DESC);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  invoice_id uuid NOT NULL,
  amount double precision NOT NULL CHECK (amount > 0),
  date date NOT NULL,
  method text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (user_id, invoice_id) REFERENCES public.invoices (user_id, id) ON DELETE CASCADE
);
CREATE INDEX payments_user_created_idx ON public.payments (user_id, created_at DESC);
CREATE INDEX payments_user_invoice_idx ON public.payments (user_id, invoice_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.businesses, public.customers, public.invoices, public.quotes, public.expenses, public.payments TO authenticated;
GRANT ALL ON public.businesses, public.customers, public.invoices, public.quotes, public.expenses, public.payments TO service_role;

ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their business" ON public.businesses FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners manage their customers" ON public.customers FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners manage their invoices" ON public.invoices FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners manage their quotes" ON public.quotes FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners manage their expenses" ON public.expenses FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners manage their payments" ON public.payments FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));