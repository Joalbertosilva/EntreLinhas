-- Moderação: limite de tamanho, exclusão staff em comentários públicos

ALTER TABLE public.interacoes
  DROP CONSTRAINT IF EXISTS interacoes_texto_max_length;

ALTER TABLE public.interacoes
  ADD CONSTRAINT interacoes_texto_max_length
    CHECK (char_length(texto) <= 2000);

ALTER TABLE public.obra_comentarios
  DROP CONSTRAINT IF EXISTS obra_comentarios_texto_max_length;

ALTER TABLE public.obra_comentarios
  ADD CONSTRAINT obra_comentarios_texto_max_length
    CHECK (char_length(texto) <= 2000);

-- Staff só remove comentários públicos em conteúdos (não reflexões privadas)
DROP POLICY IF EXISTS interacoes_delete_staff ON public.interacoes;

CREATE POLICY interacoes_delete_staff ON public.interacoes
  FOR DELETE TO authenticated
  USING (
    public.is_professor_or_admin()
    AND tipo_interacao = 'comentario_livre'
  );

DROP POLICY IF EXISTS obra_comentarios_delete_staff ON public.obra_comentarios;

CREATE POLICY obra_comentarios_delete_staff ON public.obra_comentarios
  FOR DELETE TO authenticated
  USING (public.is_professor_or_admin());