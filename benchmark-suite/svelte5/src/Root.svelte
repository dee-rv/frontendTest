<script>
  import Router from 'svelte-spa-router';
  import App from './App.svelte';

  const routes = {
    '/': App
  };
</script>

<Router {routes} />
