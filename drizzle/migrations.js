import m0000 from './0000_clumsy_zemo.sql';
import m0001 from './0001_third_the_hood.sql';
import m0002 from './0002_rename_chat_error_codes.sql';
import m0003 from './0003_daffy_jigsaw.sql';
import m0004 from './0004_backfill_last_summarized_sort_order.sql';
import m0005 from './0005_add_message_prompt.sql';
import m0006 from './0006_split_error_message_content.sql';
import journal from './meta/_journal.json';

export default {
  journal,
  migrations: {
    m0000,
    m0001,
    m0002,
    m0003,
    m0004,
    m0005,
    m0006,
  },
};
