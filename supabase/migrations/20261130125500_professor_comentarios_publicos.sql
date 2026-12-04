-- Professor e admin podem comentar em espaços públicos (conteúdo e obra da comunidade)

DROP POLICY IF EXISTS interacoes_insert_aluno ON public.interacoes;

CREATE POLICY interacoes_insert_participantes ON public.interacoes
  FOR INSERT TO authenticated
  WITH CHECK (
    usuario_id = auth.uid()
    AND (
      public.get_my_perfil() = 'aluno'
      OR (
        public.is_professor_or_admin()
        AND tipo_interacao = 'comentario_livre'
      )
    )
  );

DROP POLICY IF EXISTS interacoes_update_own ON public.interacoes;

CREATE POLICY interacoes_update_own ON public.interacoes
  FOR UPDATE TO authenticated
  USING (
    usuario_id = auth.uid()
    AND (
      public.get_my_perfil() = 'aluno'
      OR (
        public.is_professor_or_admin()
        AND tipo_interacao = 'comentario_livre'
      )
    )
  )
  WITH CHECK (usuario_id = auth.uid());

DROP POLICY IF EXISTS interacoes_delete_own ON public.interacoes;

CREATE POLICY interacoes_delete_own ON public.interacoes
  FOR DELETE TO authenticated
  USING (
    usuario_id = auth.uid()
    AND (
      public.get_my_perfil() = 'aluno'
      OR (
        public.is_professor_or_admin()
        AND tipo_interacao = 'comentario_livre'
      )
    )
  );

DROP POLICY IF EXISTS interacoes_select_public_comments ON public.interacoes;

CREATE POLICY interacoes_select_public_comments ON public.interacoes
  FOR SELECT TO authenticated
  USING (
    tipo_interacao = 'comentario_livre'
    AND (
      (
        public.get_my_perfil() = 'aluno'
        AND EXISTS (
          SELECT 1 FROM public.conteudos c
          WHERE c.id = interacoes.conteudo_id AND c.status = true
        )
      )
      OR public.is_professor_or_admin()
    )
  );

DROP POLICY IF EXISTS obra_comentarios_insert_aluno ON public.obra_comentarios;

CREATE POLICY obra_comentarios_insert ON public.obra_comentarios
  FOR INSERT TO authenticated
  WITH CHECK (
    usuario_id = auth.uid()
    AND (
      public.get_my_perfil() = 'aluno'
      OR public.is_professor_or_admin()
    )
    AND EXISTS (
      SELECT 1 FROM public.obras o
      WHERE o.id = obra_id AND o.publicado = true AND o.status = true
    )
  );

DROP POLICY IF EXISTS obra_comentarios_update_own ON public.obra_comentarios;

CREATE POLICY obra_comentarios_update_own ON public.obra_comentarios
  FOR UPDATE TO authenticated
  USING (
    usuario_id = auth.uid()
    AND (
      public.get_my_perfil() = 'aluno'
      OR public.is_professor_or_admin()
    )
  )
  WITH CHECK (usuario_id = auth.uid());

DROP POLICY IF EXISTS obra_comentarios_delete_own ON public.obra_comentarios;

CREATE POLICY obra_comentarios_delete_own ON public.obra_comentarios
  FOR DELETE TO authenticated
  USING (
    usuario_id = auth.uid()
    AND (
      public.get_my_perfil() = 'aluno'
      OR public.is_professor_or_admin()
    )
  );

-- Nomes nos comentários: alunos veem colegas e equipe (professor/admin)
DROP POLICY IF EXISTS profiles_select_peer_alunos ON public.profiles;

CREATE POLICY profiles_select_peer_alunos ON public.profiles
  FOR SELECT TO authenticated
  USING (
    public.get_my_perfil() = 'aluno'
    AND status = true
    AND (
      perfil = 'aluno'
      OR perfil IN ('professor', 'administrador')
    )
  );