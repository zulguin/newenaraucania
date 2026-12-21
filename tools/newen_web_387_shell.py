"""Keep the exact loader tested by QA as input to the Web 387 installer."""

def update(old):
    assert old.count('data-newen-web-build="386"') == 1
    assert old.count('"builds/web-000386/index.pck":65945548,') == 1
    marker = "\t\tengine.startGame({"
    first = old.index(marker)
    last = old.index("\n\t\t}).then(() => {",first)+len("\n\t\t})")
    loader = """		const pack = 'builds/web-000387/index.pck';
		const boot387 = async () => {
			if (typeof DecompressionStream !== 'function')
				throw new Error('Esta versión de Newen necesita un navegador actualizado.');
			const compressed = fetch(pack + '.gz').then(async (response) => {
				if (!response.ok || !response.body) throw new Error('No se pudo cargar el juego.');
				return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
			});
			const [, gameBytes] = await Promise.all([engine.init(GODOT_CONFIG.executable), compressed]);
			if (gameBytes.byteLength !== 66176652) throw new Error('La descarga del juego quedó incompleta.');
			await engine.preloadFile(gameBytes, pack);
			await engine.start({ args: ['--main-pack', pack] });
		};
		boot387()"""
    return (old[:first]+loader+old[last:]).replace('data-newen-web-build="386"','data-newen-web-build="387"').replace('"builds/web-000386/index.pck":65945548,','')
