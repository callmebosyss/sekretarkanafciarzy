const { 
  Client, 
  GatewayIntentBits, 
  SlashCommandBuilder, 
  Routes, 
  REST, 
  PermissionFlagsBits,
  EmbedBuilder
} = require('discord.js');

const token = process.env.TOKEN;
const clientId = "1477804152590438400";
const moderatorRoleId = "1473280556811686038";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [

  // ===== /odp =====
  new SlashCommandBuilder()
    .setName('odp')
    .setDescription('Wyślij wiadomość jako Sekretarka')
    .addStringOption(option =>
      option.setName('wiadomosc')
        .setDescription('Treść wiadomości')
        .setRequired(true)
    ),

  // ===== /ogloszenie =====
  new SlashCommandBuilder()
    .setName('ogloszenie')
    .setDescription('Wyślij ogłoszenie jako administracja')
    .addStringOption(option =>
      option.setName('tytul')
        .setDescription('Tytuł ogłoszenia')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('tresc')
        .setDescription('Treść ogłoszenia')
        .setRequired(true)
    )

].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
  await rest.put(
    Routes.applicationCommands(clientId),
    { body: commands },
  );
})();

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // 🔐 Sprawdzenie roli moderatora
  if (!interaction.member.roles.cache.has(moderatorRoleId)) {
    return interaction.reply({
      content: "❌ Nie masz uprawnień do tej komendy.",
      ephemeral: true
    });
  }

  // ===== /odp =====
  if (interaction.commandName === 'odp') {

    const msg = interaction.options.getString('wiadomosc');

    await interaction.deferReply({ ephemeral: true });

    await interaction.channel.send({
      content: msg
    });

    await interaction.deleteReply();
  }

  // ===== /ogloszenie =====
  if (interaction.commandName === 'ogloszenie') {

    const tytul = interaction.options.getString('tytul');
    const tresc = interaction.options.getString('tresc');

    const embed = new EmbedBuilder()
      .setColor(0xffa500)
      .setTitle(`📢 ${tytul}`)
      .setDescription(tresc)
      .setFooter({ text: "Ogłoszenie administracji" })
      .setTimestamp();

    await interaction.deferReply({ ephemeral: true });

    await interaction.channel.send({
      embeds: [embed]
    });

    await interaction.deleteReply();
  }

});

client.login(token);